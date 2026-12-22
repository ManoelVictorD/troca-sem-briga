import { describe, it, expect } from 'vitest';
import { textoSeguro, normalizarEntrada, lerParametros } from '../src/lib/validators.js';
import { CHAVE, lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from '../src/lib/store.js';
import { montarRelatorio } from '../src/lib/relatorio.js';
import { avaliar } from '../src/lib/regras.js';

const entrada = {
  canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel',
  dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta',
  promessa: 'nao-sei', situacao: 'ainda-nao',
  produto: 'camiseta tamanho M', loja: '', essencial: false, defeitoOculto: false,
};

function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    mapa,
  };
}

describe('textoSeguro', () => {
  it('remove controle, apara e trunca', () => {
    expect(textoSeguro('  a\u0001b\u007fc  ')).toBe('abc');
    expect(textoSeguro('x'.repeat(200))).toHaveLength(120);
    expect(textoSeguro('x'.repeat(200), 10)).toHaveLength(10);
  });
  it('não-texto vira vazio', () => {
    for (const v of [null, undefined, 42, {}, []]) expect(textoSeguro(v)).toBe('');
  });
});

describe('normalizarEntrada', () => {
  it('aceita entrada válida e descarta chave extra', () => {
    const n = normalizarEntrada({ ...entrada, extra: 'x', senha: '1234' });
    expect(n).toEqual(entrada);
    expect(n.extra).toBeUndefined();
    expect(n.senha).toBeUndefined();
  });
  it('força booleanos e trunca produto e loja', () => {
    const n = normalizarEntrada({ ...entrada, essencial: 'sim', defeitoOculto: 1, produto: 'x'.repeat(90) });
    expect(n.essencial).toBe(false);
    expect(n.defeitoOculto).toBe(false);
    expect(n.produto).toHaveLength(60);
  });
  it('forma irrecuperável retorna null', () => {
    for (const v of [null, undefined, 'x', 42, [], {}]) expect(normalizarEntrada(v)).toBeNull();
    expect(normalizarEntrada({ ...entrada, canal: 'outro' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, dataBase: '2026-02-30' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, dataBase: 20261219 })).toBeNull();
  });
});

describe('lerParametros', () => {
  it('só exemplo=1 vale; nada muda regra ou veredito', () => {
    expect(lerParametros('?exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=0')).toEqual({ exemplo: false });
    expect(lerParametros('?hoje=2027-01-01&prazo=90')).toEqual({ exemplo: false });
    expect(lerParametros('')).toEqual({ exemplo: false });
    expect(lerParametros(null)).toEqual({ exemplo: false });
    expect(lerParametros(undefined)).toEqual({ exemplo: false });
  });
});

describe('store local', () => {
  it('chave própria do app', () => {
    expect(CHAVE).toBe('troca-sem-briga:casos:v1');
  });
  it('salvar, ler e apagar', () => {
    const s = storageFalso();
    expect(lerCasos(s)).toEqual([]);
    const r = salvarCaso(s, { id: 'caso-1', rotulo: 'Troca camiseta', salvoEm: '2026-12-22T00:00:00Z', entrada });
    expect(r.ok).toBe(true);
    expect(lerCasos(s)).toHaveLength(1);
    expect(lerCasos(s)[0].rotulo).toBe('Troca camiseta');
    expect(apagarCaso(s, 'caso-1').ok).toBe(true);
    expect(lerCasos(s)).toEqual([]);
  });
  it('salvar inválido e storage que lança viram erro legível', () => {
    const s = storageFalso();
    expect(salvarCaso(s, { entrada: { canal: 'x' } })).toEqual({ ok: false, erro: 'Conferência inválida para salvar.' });
    expect(salvarCaso(s, null).ok).toBe(false);
    const quebrado = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(quebrado, { id: 'a', rotulo: 'b', salvoEm: '', entrada }))
      .toEqual({ ok: false, erro: 'Armazenamento local indisponível neste navegador.' });
    expect(apagarCaso(quebrado, 'a').ok).toBe(false);
  });
  it('dado corrompido vira lista vazia, nunca quebra', () => {
    expect(lerCasos(storageFalso({ [CHAVE]: 'lixo{' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '{"a":1}' }))).toEqual([]);
    const lista = JSON.stringify([{ entrada: null }, { id: 'ok', rotulo: 'r', salvoEm: '', entrada }, 'lixo', null]);
    expect(lerCasos(storageFalso({ [CHAVE]: lista }))).toHaveLength(1);
  });
  it('exportar e importar com ida e volta', () => {
    const casos = [{ id: 'a', rotulo: 'um', salvoEm: '', entrada }];
    const texto = exportarCasos(casos);
    expect(JSON.parse(texto).app).toBe('troca-sem-briga');
    expect(importarCasos(texto)).toEqual({ ok: true, casos });
    expect(importarCasos('{"app":"outro","casos":[]}').erro).toContain('Troca Sem Briga');
    expect(importarCasos('{"app":"troca-sem-briga"}').ok).toBe(false);
    expect(importarCasos('não json').erro).toContain('JSON válido');
    expect(importarCasos(null).ok).toBe(false);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
  });
  it('relatório usa a entrada salva sem vazar chave extra', () => {
    const texto = montarRelatorio(entrada, avaliar(entrada, '2026-12-22'));
    expect(texto).toContain('camiseta tamanho M');
    expect(texto).not.toContain('senha:');
  });
});

describe('ramos de padrão do relatório e do store', () => {
  it('relatório sem produto, sem loja e sem limite legal', () => {
    const e = { ...entrada, canal: 'loja-fisica', promessa: 'nao', produto: '', loja: '' };
    const texto = montarRelatorio(e, avaliar(e, '2026-12-22'));
    expect(texto).toContain('Produto: não informado');
    expect(texto).toContain('Prazo do caso: sem prazo legal: troca por acordo com a loja');
    expect(texto).not.toContain('limite em');
  });
  it('saneado e salvar preenchem id e rótulo padrão', () => {
    const s = storageFalso({ [CHAVE]: JSON.stringify([{ entrada }]) });
    expect(lerCasos(s)[0].id).toBe('caso');
    expect(lerCasos(s)[0].rotulo).toBe('Conferência salva');
    const s2 = storageFalso();
    const r = salvarCaso(s2, { entrada });
    expect(r.casos[0].id).toBe('caso-1');
    expect(r.casos[0].rotulo).toBe('Conferência salva');
  });
});
