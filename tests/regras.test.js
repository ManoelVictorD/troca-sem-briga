import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada, prazoAplicavel, diasEntre, somarDias, dataValida, formatarData, ROTULOS_VEREDITO } from '../src/lib/regras.js';
import { PRAZOS } from '../src/lib/dados.js';

const base = {
  canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel',
  dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta',
  promessa: 'nao-sei', situacao: 'ainda-nao',
  produto: 'camiseta tamanho M', loja: '', essencial: false, defeitoOculto: false,
};
const sinal = (r, id) => r.sinais.find((s) => s.id === id);

describe('datas e prazos declarados', () => {
  it('prazos 7, 30, 90 e conserto 30 travados', () => {
    expect(PRAZOS).toEqual({ arrependimento: 7, defeitoNaoDuravel: 30, defeitoDuravel: 90, consertoFornecedor: 30 });
  });
  it('diasEntre conta calendário sem fuso', () => {
    expect(diasEntre('2026-12-19', '2026-12-26')).toBe(7);
    expect(diasEntre('2026-12-26', '2026-12-26')).toBe(0);
    expect(diasEntre('2026-12-27', '2026-12-26')).toBe(-1);
    expect(diasEntre('lixo', '2026-12-26')).toBeNull();
    expect(diasEntre('2026-12-19', '')).toBeNull();
    expect(diasEntre('2026-02-30', '2026-12-26')).toBeNull();
  });
  it('somarDias atravessa mês e ano', () => {
    expect(somarDias('2026-12-19', 7)).toBe('2026-12-26');
    expect(somarDias('2026-12-25', 7)).toBe('2027-01-01');
    expect(somarDias('2026-12-19', 90)).toBe('2027-03-19');
    expect(somarDias('2026-12-19', 30)).toBe('2027-01-18');
    expect(somarDias('lixo', 7)).toBeNull();
    expect(somarDias('2026-12-19', 1.5)).toBeNull();
  });
  it('dataValida rejeita dia inexistente e ano absurdo', () => {
    expect(dataValida('2026-12-25')).toBe(true);
    expect(dataValida('2024-02-29')).toBe(true);
    expect(dataValida('2026-02-29')).toBe(false);
    expect(dataValida('2026-13-01')).toBe(false);
    expect(dataValida('2026-00-10')).toBe(false);
    expect(dataValida('2026-12-32')).toBe(false);
    expect(dataValida('1999-12-25')).toBe(false);
    expect(dataValida('2101-01-01')).toBe(false);
    expect(dataValida('25/12/2026')).toBe(false);
    expect(dataValida(null)).toBe(false);
    expect(dataValida(20261225)).toBe(false);
  });
  it('formatarData em pt-BR e vazio para inválida', () => {
    expect(formatarData('2026-12-26')).toBe('26/12/2026');
    expect(formatarData('lixo')).toBe('');
  });
});

describe('prazoAplicavel', () => {
  it('arrependimento fora da loja: 7 dias', () => {
    const p = prazoAplicavel(base);
    expect(p.tipo).toBe('arrependimento');
    expect(p.diasMin).toBe(7);
    expect(p.limiteMin).toBe('2026-12-26');
    expect(prazoAplicavel({ ...base, canal: 'fora-da-loja' }).diasMax).toBe(7);
  });
  it('loja física: promessa, indefinido e acordo', () => {
    expect(prazoAplicavel({ ...base, canal: 'loja-fisica', promessa: 'sim' }).tipo).toBe('promessa');
    expect(prazoAplicavel({ ...base, canal: 'loja-fisica', promessa: 'nao-sei' }).tipo).toBe('indefinido');
    const acordo = prazoAplicavel({ ...base, canal: 'loja-fisica', promessa: 'nao' });
    expect(acordo.tipo).toBe('acordo');
    expect(acordo.diasMin).toBeNull();
    expect(acordo.limiteMin).toBeNull();
  });
  it('defeito: 90 durável, 30 não durável, incerto com faixa', () => {
    expect(prazoAplicavel({ ...base, motivo: 'defeito' }).diasMin).toBe(90);
    expect(prazoAplicavel({ ...base, motivo: 'defeito', tipoProduto: 'nao-duravel' }).limiteMin).toBe('2027-01-18');
    const incerto = prazoAplicavel({ ...base, motivo: 'defeito', tipoProduto: 'nao-sei' });
    expect(incerto.tipo).toBe('defeito-incerto');
    expect(incerto.diasMin).toBe(30);
    expect(incerto.diasMax).toBe(90);
  });
});

describe('validarEntrada', () => {
  it('entrada válida não tem erro', () => {
    expect(validarEntrada(base)).toEqual([]);
  });
  it('ausente ou não objeto', () => {
    expect(validarEntrada(null)).toEqual(['Preencha a conferência para ver o resultado.']);
    expect(validarEntrada('x')).toHaveLength(1);
    expect(validarEntrada(undefined)).toHaveLength(1);
  });
  it('cada campo inválido gera seu erro legível', () => {
    const erros = validarEntrada({ canal: 'x', motivo: '', tipoProduto: '', dataBase: 'ontem', nota: '', embalagem: '', promessa: '', situacao: '', produto: 42, loja: 'x'.repeat(61) });
    expect(erros).toHaveLength(10);
    expect(erros[0]).toContain('onde o presente foi comprado');
    expect(erros[3]).toContain('data do recebimento');
  });
  it('produto e loja até 60 caracteres', () => {
    expect(validarEntrada({ ...base, produto: 'x'.repeat(60) })).toEqual([]);
    expect(validarEntrada({ ...base, produto: 'x'.repeat(61) })).toHaveLength(1);
    expect(validarEntrada({ ...base, loja: 'x'.repeat(61) })).toHaveLength(1);
  });
  it('avaliar com erro devolve ok falso sem veredito', () => {
    const r = avaliar({ ...base, canal: 'x' });
    expect(r.ok).toBe(false);
    expect(r.veredito).toBeUndefined();
  });
  it('data no futuro vira erro legível', () => {
    const r = avaliar({ ...base, dataBase: '2027-01-10' }, '2026-12-22');
    expect(r.ok).toBe(false);
    expect(r.erros[0]).toContain('futuro');
  });
});

describe('avaliar: dentro do prazo', () => {
  it('exemplo internet: veredito, prazo e sinais', () => {
    const r = avaliar(base, '2026-12-22');
    expect(r.ok).toBe(true);
    expect(r.veredito).toBe('dentro-do-prazo');
    expect(r.rotulo).toBe('DENTRO DO PRAZO: PEÇA A TROCA OU A DEVOLUÇÃO');
    expect(r.prazo.limiteMin).toBe('2026-12-26');
    expect(r.prazo.decorridos).toBe(3);
    expect(r.prazo.restantesMin).toBe(4);
    expect(r.prazo.vencido).toBe(false);
    expect(r.sinais.map((s) => s.id)).toEqual(['regra', 'prazo', 'nota', 'embalagem', 'situacao']);
    expect(sinal(r, 'prazo').titulo).toBe('Dentro do prazo até 26/12/2026 (faltam 4 dia(s))');
    expect(r.blocoEscalada).toBeNull();
    expect(r.listaConferencia).toHaveLength(6);
    expect(r.roteiro).toHaveLength(5);
    expect(r.textoPronto).toContain('camiseta tamanho M');
    expect(r.textoPronto).toContain('art. 49');
  });
  it('hoje padrão é 22/12/2026', () => {
    expect(avaliar(base).prazo.restantesMin).toBe(4);
  });
  it('todo sinal carrega fonte e data de 18/12/2026', () => {
    for (const s of avaliar(base).sinais) {
      expect(s.fonte.length).toBeGreaterThan(20);
      expect(s.dataFonte).toBe('2026-12-18');
    }
  });
  it('último dia avisa urgência e segue dentro', () => {
    const r = avaliar(base, '2026-12-26');
    expect(r.veredito).toBe('dentro-do-prazo');
    expect(sinal(r, 'prazo').nivel).toBe('atencao');
    expect(sinal(r, 'prazo').titulo).toContain('Hoje é o último dia');
  });
  it('um dia depois vence', () => {
    const r = avaliar(base, '2026-12-27');
    expect(r.veredito).toBe('prazo-vencido');
    expect(r.prazo.vencido).toBe(true);
    expect(r.prazo.restantesMin).toBe(-1);
    expect(sinal(r, 'prazo').nivel).toBe('impeditivo');
  });
});

describe('avaliar: loja física, promessa e acordo', () => {
  it('sem promessa: acordo, regra impeditiva', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao' }, '2026-12-22');
    expect(r.veredito).toBe('acordo-com-a-loja');
    expect(sinal(r, 'regra').nivel).toBe('impeditivo');
    expect(r.textoPronto).toContain('acordo de boa vontade');
    expect(r.prazo.limiteMin).toBeNull();
  });
  it('com promessa: cobre a promessa', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'sim' }, '2026-12-22');
    expect(r.veredito).toBe('promessa-da-loja');
    expect(sinal(r, 'promessa').nivel).toBe('ok');
    expect(r.textoPronto).toContain('art. 30');
  });
  it('promessa incerta: confira o cupom', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao-sei' }, '2026-12-22');
    expect(r.veredito).toBe('confira-o-prazo');
    expect(sinal(r, 'prazo').nivel).toBe('atencao');
    expect(sinal(r, 'promessa').nivel).toBe('atencao');
  });
});

describe('avaliar: defeito', () => {
  it('durável dentro de 90 dias, com sinal de conserto', () => {
    const r = avaliar({ ...base, motivo: 'defeito', canal: 'loja-fisica' }, '2026-12-22');
    expect(r.veredito).toBe('dentro-do-prazo');
    expect(r.prazo.limiteMin).toBe('2027-03-19');
    expect(sinal(r, 'conserto').nivel).toBe('atencao');
    expect(r.textoPronto).toContain('art. 18');
  });
  it('não durável vence em 30 dias', () => {
    const e = { ...base, motivo: 'defeito', tipoProduto: 'nao-duravel' };
    expect(avaliar(e, '2027-01-18').veredito).toBe('dentro-do-prazo');
    expect(avaliar(e, '2027-01-19').veredito).toBe('prazo-vencido');
  });
  it('tipo incerto entre 31 e 90 dias: confira', () => {
    const e = { ...base, motivo: 'defeito', tipoProduto: 'nao-sei' };
    expect(avaliar(e, '2027-01-10').veredito).toBe('dentro-do-prazo');
    const meio = avaliar(e, '2027-02-10');
    expect(meio.veredito).toBe('confira-o-prazo');
    expect(sinal(meio, 'prazo').titulo).toContain('durável');
    expect(avaliar(e, '2027-03-20').veredito).toBe('prazo-vencido');
  });
  it('essencial e oculto geram sinais próprios', () => {
    const r = avaliar({ ...base, motivo: 'defeito', essencial: true, defeitoOculto: true }, '2026-12-22');
    expect(sinal(r, 'essencial').nivel).toBe('ok');
    expect(sinal(r, 'oculto').nivel).toBe('ok');
    const sem = avaliar({ ...base, motivo: 'defeito', essencial: 'sim', defeitoOculto: 1 }, '2026-12-22');
    expect(sinal(sem, 'essencial')).toBeUndefined();
    expect(sinal(sem, 'oculto')).toBeUndefined();
  });
});

describe('avaliar: nota, embalagem e situação', () => {
  it('sem nota e usado viram atenção, sem cancelar prazo', () => {
    const r = avaliar({ ...base, nota: 'nao', embalagem: 'usado' }, '2026-12-22');
    expect(r.veredito).toBe('dentro-do-prazo');
    expect(sinal(r, 'nota').nivel).toBe('atencao');
    expect(sinal(r, 'embalagem').nivel).toBe('atencao');
    expect(r.atencoes).toBe(2);
  });
  it('nota incerta e embalagem aberta', () => {
    const r = avaliar({ ...base, nota: 'nao-sei', embalagem: 'aberta' }, '2026-12-22');
    expect(sinal(r, 'nota').titulo).toContain('Procure');
    expect(sinal(r, 'embalagem').titulo).toContain('aberta');
  });
  it('recusa de direito claro é grave e abre escalada', () => {
    const r = avaliar({ ...base, situacao: 'loja-recusou' }, '2026-12-22');
    expect(sinal(r, 'situacao').nivel).toBe('grave');
    expect(r.graves).toBe(1);
    expect(r.blocoEscalada).toHaveLength(3);
    expect(r.blocoEscalada[1].titulo).toContain('consumidor.gov.br');
  });
  it('recusa no acordo é atenção, com escalada mesmo assim', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao', situacao: 'loja-recusou' }, '2026-12-22');
    expect(sinal(r, 'situacao').nivel).toBe('atencao');
    expect(r.blocoEscalada).toHaveLength(3);
  });
  it('crédito oferecido: atenção com texto conforme direito', () => {
    const dentro = avaliar({ ...base, situacao: 'ofereceu-credito' }, '2026-12-22');
    expect(sinal(dentro, 'situacao').detalhe).toContain('crédito não é a única saída');
    const acordo = avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao', situacao: 'ofereceu-credito' }, '2026-12-22');
    expect(sinal(acordo, 'situacao').detalhe).toContain('bom acordo');
  });
  it('contadores somam o total de sinais', () => {
    const r = avaliar({ ...base, motivo: 'defeito', nota: 'nao', situacao: 'loja-recusou', essencial: true }, '2026-12-22');
    expect(r.cumpridos + r.atencoes + r.impeditivos + r.graves).toBe(r.sinais.length);
  });
  it('rótulos de veredito completos', () => {
    expect(Object.keys(ROTULOS_VEREDITO).sort()).toEqual(['acordo-com-a-loja', 'confira-o-prazo', 'dentro-do-prazo', 'prazo-vencido', 'promessa-da-loja']);
  });
});
