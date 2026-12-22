// fuzz.mjs - fuzzing das funções puras (baseline A46), seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; dentro do prazo
// nunca coexiste com prazo vencido; acordo e promessa só na loja
// física sem defeito; recusa com direito claro sempre gera escalada;
// importação malformada nunca quebra.

import { avaliar } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261222;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const entrada = {
    canal: escolher(['internet', 'fora-da-loja', 'loja-fisica', '', null]),
    motivo: escolher(['arrependimento', 'defeito', 'x']),
    tipoProduto: escolher(['duravel', 'nao-duravel', 'nao-sei', '']),
    dataBase: escolher(['2026-12-19', '2026-12-25', '2026-11-01', '2026-02-30', 'lixo', null]),
    nota: escolher(['sim', 'nao', 'nao-sei', 'x']),
    embalagem: escolher(['intacta', 'aberta', 'usado', '']),
    promessa: escolher(['sim', 'nao', 'nao-sei', 'x']),
    situacao: escolher(['ainda-nao', 'loja-recusou', 'ofereceu-credito', '']),
    produto: escolher(['camiseta', '', '<img onerror>', 'x'.repeat(80), null]),
    loja: escolher(['', 'Loja do Centro', null]),
    essencial: aleatorio() > 0.7,
    defeitoOculto: aleatorio() > 0.6,
  };
  const hoje = escolher(['2026-12-22', '2026-12-26', '2027-01-19', '2027-03-20']);
  const r = avaliar(entrada, hoje);
  if (r.ok) {
    if (r.veredito === 'dentro-do-prazo' && r.prazo.vencido) {
      throw new Error(`invariante: dentro do prazo vencido (${JSON.stringify(entrada)} ${hoje})`);
    }
    if ((r.veredito === 'acordo-com-a-loja' || r.veredito === 'promessa-da-loja')
      && (entrada.canal !== 'loja-fisica' || entrada.motivo !== 'arrependimento')) {
      throw new Error('invariante: acordo/promessa fora da loja física sem defeito');
    }
    if (r.prazo.vencido && r.veredito !== 'prazo-vencido') {
      throw new Error('invariante: vencido sem veredito prazo-vencido');
    }
    if (entrada.situacao === 'loja-recusou' && !r.blocoEscalada) throw new Error('invariante: recusa sem escalada');
    if (entrada.situacao !== 'loja-recusou' && r.blocoEscalada) throw new Error('invariante: escalada sem recusa');
    if (r.cumpridos + r.atencoes + r.impeditivos + r.graves !== r.sinais.length) {
      throw new Error('invariante: contadores não somam os sinais');
    }
    if (!r.textoPronto.includes('troca sem briga')) throw new Error('invariante: texto pronto ausente');
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'troca-sem-briga', casos: [{ entrada }] }));
  importar(escolher(['', 'lixo', '{}', '[]', null]));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
