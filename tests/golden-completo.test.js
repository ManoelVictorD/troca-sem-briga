// Golden completo (mutação A83): hash da saída inteira de avaliar e do
// relatório para uma amostra determinística que cobre todos os valores
// de canal, motivo, tipo, promessa, situação, nota, embalagem, essencial,
// defeito oculto e datas de fronteira. Qualquer mudança de texto, prazo,
// nível ou ordem de regra quebra o hash e exige revisão consciente.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { avaliar } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';
import { normalizarEntrada, lerParametros, textoSeguro } from '../src/lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos, CHAVE } from '../src/lib/store.js';

const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const DATAS = ['2026-12-19', '2026-12-15', '2026-11-22', '2026-09-23', '2026-12-22', '2026-12-26', '2026-02-30', '2025-01-01', ''];
const NOTAS = ['sim', 'nao', 'nao-sei'];
const EMBALAGENS = ['intacta', 'aberta', 'usado'];

function amostra() {
  const entradas = [];
  let i = 0;
  for (const canal of ['internet', 'fora-da-loja', 'loja-fisica'])
    for (const motivo of ['arrependimento', 'defeito'])
      for (const tipoProduto of ['duravel', 'nao-duravel', 'nao-sei'])
        for (const promessa of ['sim', 'nao', 'nao-sei'])
          for (const situacao of ['ainda-nao', 'loja-recusou', 'ofereceu-credito']) {
            entradas.push({
              canal, motivo, tipoProduto, promessa, situacao,
              dataBase: DATAS[i % DATAS.length],
              nota: NOTAS[i % 3], embalagem: EMBALAGENS[i % 3],
              produto: i % 4 === 0 ? '' : 'camiseta tamanho M',
              loja: i % 5 === 0 ? '' : 'Loja do Centro',
              essencial: i % 2 === 0, defeitoOculto: i % 3 === 0,
            });
            i++;
          }
  return entradas;
}

describe('golden completo da amostra', () => {
  it('hash de avaliar para a amostra inteira', () => {
    const saidas = amostra().map((e) => avaliar(e, '2026-12-22'));
    expect(hash(saidas)).toBe('1038142a5cdde407e9f82ed308b707ee4fb37b64b6c422158836097385361b23');
  });
  it('hash do relatório para a amostra inteira', () => {
    const textos = amostra().map((e) => montarRelatorio(e, avaliar(e, '2026-12-22')));
    expect(hash(textos)).toBe('ba8aaf2889b41ac6f581bbb3e26babefd765e59e6d4df39ce11d435037034320');
  });
  it('hash de normalizar, parâmetros e texto seguro', () => {
    const entradas = [null, undefined, 42, 'x', [], {}, { canal: 'internet' },
      { canal: 'x', motivo: 'y', tipoProduto: 'z', dataBase: '2026-13-01', nota: 'a', embalagem: 'b', promessa: 'c', situacao: 'd', produto: '  a  b ', loja: '', essencial: 'sim', defeitoOculto: 1 },
      { canal: 'loja-fisica', motivo: 'defeito', tipoProduto: 'duravel', dataBase: '2026-12-01', nota: 'sim', embalagem: 'aberta', promessa: 'sim', situacao: 'loja-recusou', produto: 'x'.repeat(90), loja: 'y'.repeat(90), essencial: true, defeitoOculto: true, senha: '123' }];
    expect(hash(entradas.map(normalizarEntrada))).toBe('d18c765c60f33e434e56fe213f89b653408e373c8d6affddeaf04202365f9a72');
    expect(hash(['', '?exemplo=1', '?exemplo=0', '?exemplo=1&prazo=90', null, undefined, 42, {}].map(lerParametros))).toBe('c4cd9b5e4553fa1421cc21e551cd599b375c50c357ad0bfb8f949d22005eb581');
    expect(hash(['', '  a   b  ', 'x'.repeat(90), null, 42, '<b>oi</b>'].map((v) => textoSeguro(v, 60)))).toBe('ba3f4a4308ac3569611b94db1ee6f7bc3c4695fa492462f29ba2a94b84902918');
  });
  it('hash da sequência do store', () => {
    const base = { canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel', dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta', promessa: 'nao-sei', situacao: 'ainda-nao', produto: 'camiseta', loja: '', essencial: false, defeitoOculto: false };
    const falso = (inicial = {}) => {
      const m = new Map(Object.entries(inicial));
      return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
    };
    const seq = []; const s = falso();
    seq.push(lerCasos(s)); seq.push(salvarCaso(s, { id: 'a', rotulo: 'Um', entrada: base }));
    seq.push(salvarCaso(s, { entrada: { ...base, canal: 'loja-fisica' } })); seq.push(lerCasos(s));
    seq.push(exportarCasos(lerCasos(s))); seq.push(apagarCaso(s, 'a')); seq.push(apagarCaso(s, 'zzz'));
    seq.push(importarCasos(exportarCasos(lerCasos(s))));
    seq.push(importarCasos('')); seq.push(importarCasos('{}')); seq.push(importarCasos('{"app":"outro","casos":[]}'));
    seq.push(importarCasos(JSON.stringify({ app: 'troca-sem-briga', versao: 1, casos: [{ id: 'x', rotulo: 'R', entrada: base, senha: '1' }] })));
    const cheio = falso({ [CHAVE]: JSON.stringify(Array.from({ length: 25 }, (_, i) => ({ id: 'c' + i, rotulo: 'R' + i, entrada: base }))) });
    seq.push(lerCasos(cheio).length); seq.push(salvarCaso(cheio, { entrada: base }));
    const quebrado = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('y'); }, removeItem: () => {} };
    seq.push(lerCasos(quebrado)); seq.push(salvarCaso(quebrado, { entrada: base }));
    expect(hash(seq)).toBe('b965ae9f6eb2a8551d98c08a51c278c05eaaeb07adecbe0d1a4e4f3b930351aa');
  });
});
