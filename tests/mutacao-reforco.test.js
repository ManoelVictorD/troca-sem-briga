// mutacao-reforco.test.js - asserções exatas nas fronteiras que o
// Stryker costuma deixar vivas: comparações de prazo, contadores,
// ordem de prioridade do veredito e limites de importação.
import { describe, it, expect } from 'vitest';
import { avaliar, diasEntre, somarDias, dataValida, validarEntrada, prazoAplicavel } from '../src/lib/regras.js';
import { normalizarEntrada, textoSeguro, lerParametros } from '../src/lib/validators.js';
import { importarCasos, salvarCaso, lerCasos, apagarCaso, exportarCasos, CHAVE } from '../src/lib/store.js';

const base = {
  canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel',
  dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta',
  promessa: 'nao-sei', situacao: 'ainda-nao',
  produto: 'camiseta tamanho M', loja: '', essencial: false, defeitoOculto: false,
};

describe('fronteiras do prazo de 7 dias', () => {
  it('25 faltam 1, 26 é hoje, 27 venceu', () => {
    expect(avaliar(base, '2026-12-25').prazo.restantesMin).toBe(1);
    expect(avaliar(base, '2026-12-25').veredito).toBe('dentro-do-prazo');
    expect(avaliar(base, '2026-12-26').prazo.restantesMin).toBe(0);
    expect(avaliar(base, '2026-12-26').prazo.vencido).toBe(false);
    expect(avaliar(base, '2026-12-27').prazo.restantesMin).toBe(-1);
    expect(avaliar(base, '2026-12-27').prazo.vencido).toBe(true);
    expect(avaliar(base, '2026-12-27').veredito).toBe('prazo-vencido');
  });
  it('recebido hoje: 0 decorridos, 7 restantes', () => {
    const r = avaliar(base, '2026-12-19');
    expect(r.prazo.decorridos).toBe(0);
    expect(r.prazo.restantesMin).toBe(7);
  });
  it('diasEntre e somarDias exatos', () => {
    expect(diasEntre('2026-12-26', '2026-12-26')).toBe(0);
    expect(diasEntre('2026-01-01', '2027-01-01')).toBe(365);
    expect(diasEntre('2024-01-01', '2025-01-01')).toBe(366);
    expect(somarDias('2026-12-19', 0)).toBe('2026-12-19');
    expect(somarDias('2026-12-19', -1)).toBe('2026-12-18');
  });
  it('dataValida fronteiras de ano e mês', () => {
    expect(dataValida('2000-01-01')).toBe(true);
    expect(dataValida('2100-12-31')).toBe(true);
    expect(dataValida('2026-01-31')).toBe(true);
    expect(dataValida('2026-04-31')).toBe(false);
    expect(dataValida('2026-12-00')).toBe(false);
  });
});

describe('fronteiras de defeito 30 e 90', () => {
  it('não durável: dia 30 dentro, dia 31 fora', () => {
    const e = { ...base, motivo: 'defeito', tipoProduto: 'nao-duravel' };
    expect(avaliar(e, '2027-01-18').prazo.restantesMin).toBe(0);
    expect(avaliar(e, '2027-01-19').prazo.restantesMin).toBe(-1);
  });
  it('durável: dia 90 dentro, dia 91 fora', () => {
    const e = { ...base, motivo: 'defeito', tipoProduto: 'duravel' };
    expect(avaliar(e, '2027-03-19').veredito).toBe('dentro-do-prazo');
    expect(avaliar(e, '2027-03-20').veredito).toBe('prazo-vencido');
  });
  it('incerto: 30 dentro, 31 confira, 90 confira, 91 fora', () => {
    const e = { ...base, motivo: 'defeito', tipoProduto: 'nao-sei' };
    expect(avaliar(e, '2027-01-18').veredito).toBe('dentro-do-prazo');
    expect(avaliar(e, '2027-01-19').veredito).toBe('confira-o-prazo');
    expect(avaliar(e, '2027-03-19').veredito).toBe('confira-o-prazo');
    expect(avaliar(e, '2027-03-20').veredito).toBe('prazo-vencido');
  });
  it('prazoAplicavel rótulos exatos', () => {
    expect(prazoAplicavel(base).rotulo).toBe('7 dias corridos do recebimento (arrependimento fora da loja)');
    expect(prazoAplicavel({ ...base, motivo: 'defeito' }).rotulo).toBe('90 dias para reclamar do defeito (produto durável)');
    expect(prazoAplicavel({ ...base, canal: 'loja-fisica', promessa: 'nao' }).rotulo).toBe('sem prazo legal: troca por acordo com a loja');
  });
});

describe('contadores e prioridade do veredito', () => {
  it('contadores exatos no caso completo com recusa', () => {
    const r = avaliar({ ...base, motivo: 'defeito', nota: 'nao', embalagem: 'usado', situacao: 'loja-recusou', essencial: true, defeitoOculto: true }, '2026-12-22');
    expect(r.sinais.map((s) => s.id)).toEqual(['regra', 'prazo', 'nota', 'embalagem', 'essencial', 'oculto', 'conserto', 'situacao']);
    expect(r.cumpridos).toBe(4);
    expect(r.atencoes).toBe(3);
    expect(r.impeditivos).toBe(0);
    expect(r.graves).toBe(1);
  });
  it('prioridade: acordo e promessa mandam sobre data', () => {
    expect(avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao' }, '2027-06-01').veredito).toBe('acordo-com-a-loja');
    expect(avaliar({ ...base, canal: 'loja-fisica', promessa: 'sim' }, '2027-06-01').veredito).toBe('promessa-da-loja');
    expect(avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao-sei' }, '2027-06-01').veredito).toBe('confira-o-prazo');
    expect(avaliar(base, '2027-06-01').veredito).toBe('prazo-vencido');
  });
  it('checkbox só vale com true booleano', () => {
    expect(avaliar({ ...base, motivo: 'defeito', essencial: 'sim' }, '2026-12-22').sinais.some((s) => s.id === 'essencial')).toBe(false);
    expect(avaliar({ ...base, motivo: 'defeito', defeitoOculto: 1 }, '2026-12-22').sinais.some((s) => s.id === 'oculto')).toBe(false);
  });
  it('validar produto 60 passa, 61 reprova', () => {
    expect(validarEntrada({ ...base, produto: 'x'.repeat(60) })).toEqual([]);
    expect(validarEntrada({ ...base, produto: 'x'.repeat(61) })).toHaveLength(1);
  });
});

describe('fronteiras de importação e store', () => {
  it('200000 caracteres passa, 200001 não', () => {
    const grande = JSON.stringify({ app: 'troca-sem-briga', casos: [], enchimento: 'x'.repeat(199940) });
    expect(grande.length).toBeLessThanOrEqual(200000);
    expect(importarCasos(grande).ok).toBe(true);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
  });
  it('salvar substitui e mantém ordem do mais novo', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
    salvarCaso(s, { id: 'a', rotulo: 'primeiro', salvoEm: '', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'segundo', salvoEm: '', entrada: base });
    expect(lerCasos(s).map((c) => c.id)).toEqual(['b', 'a']);
    salvarCaso(s, { id: 'a', rotulo: 'atualizado', salvoEm: '', entrada: base });
    expect(lerCasos(s).map((c) => c.rotulo)).toEqual(['atualizado', 'segundo']);
  });
  it('textoSeguro fronteiras de comprimento e controle', () => {
    expect(textoSeguro('a'.repeat(121))).toHaveLength(120);
    expect(textoSeguro('a'.repeat(119))).toHaveLength(119);
    expect(textoSeguro('\u0000\u001f\u007f')).toBe('');
    expect(textoSeguro(' a b ')).toBe('a b');
    expect(textoSeguro('abcdef', 3)).toBe('abc');
    expect(textoSeguro('ab', 3)).toBe('ab');
  });
  it('lerParametros só exemplo igual a 1', () => {
    expect(lerParametros('?exemplo=1&x=2').exemplo).toBe(true);
    expect(lerParametros('?exemplo=01').exemplo).toBe(false);
    expect(lerParametros('?exemplo=true').exemplo).toBe(false);
    expect(lerParametros('exemplo=1').exemplo).toBe(true);
    expect(lerParametros(42).exemplo).toBe(false);
  });
  it('normalizar descarta e força cada campo', () => {
    expect(normalizarEntrada({ ...base, essencial: true }).essencial).toBe(true);
    expect(normalizarEntrada({ ...base, canal: 'INTERNET' })).toBeNull();
    expect(normalizarEntrada([base])).toBeNull();
    expect(normalizarEntrada({ ...base, produto: null }).produto).toBe('');
  });
  it('store: apagar inexistente, exportar exato, teto exato', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, String(v)) };
    expect(apagarCaso(s, 'nada')).toEqual({ ok: true, casos: [] });
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-22', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'dois', salvoEm: '2026-12-22', entrada: base });
    expect(apagarCaso(s, 'a').casos.map((c) => c.id)).toEqual(['b']);
    expect(exportarCasos(lerCasos(s))).toBe(JSON.stringify({
      app: 'troca-sem-briga', versao: 1,
      casos: [{ id: 'b', rotulo: 'dois', salvoEm: '2026-12-22', entrada: base }],
    }, null, 2));
    expect(CHAVE).toBe('troca-sem-briga:casos:v1');
    for (let i = 0; i < 30; i++) salvarCaso(s, { id: `c${i}`, rotulo: `r${i}`, salvoEm: '', entrada: base });
    expect(lerCasos(s)).toHaveLength(20);
    expect(lerCasos(s)[0].id).toBe('c29');
    expect(lerCasos(s)[19].id).toBe('c10');
  });
  it('importar fronteiras de forma', () => {
    expect(importarCasos(JSON.stringify({ app: 'troca-sem-briga', casos: 'x' })).ok).toBe(false);
    expect(importarCasos(JSON.stringify({ app: 'troca-sem-briga', casos: [] }))).toEqual({ ok: true, casos: [] });
    expect(importarCasos(JSON.stringify({ casos: [] })).erro).toContain('não parece uma exportação do Troca Sem Briga');
    const muitos = Array.from({ length: 25 }, (_, i) => ({ id: `i${i}`, rotulo: 'r', salvoEm: '', entrada: base }));
    expect(importarCasos(JSON.stringify({ app: 'troca-sem-briga', casos: muitos })).casos).toHaveLength(20);
  });
});
