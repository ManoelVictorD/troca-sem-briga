// validators.js - validação e saneamento de tudo que entra de fora
// (formulário, URL, arquivo importado, armazenamento local).
// Princípio (baseline A9/A10): dado ruim vira erro legível, nunca
// exceção nem tela quebrada.

import { validarEntrada } from './regras.js';
import { OPCOES } from './dados.js';

const MAX_TEXTO = 120;

export function textoSeguro(valor, max = MAX_TEXTO) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

// Normaliza um objeto qualquer para o formato de entrada conhecido,
// descartando chaves extras e forçando tipos. Retorna null se a forma
// for irrecuperável.
export function normalizarEntrada(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const entrada = {
    canal: OPCOES.canal.includes(bruto.canal) ? bruto.canal : '',
    motivo: OPCOES.motivo.includes(bruto.motivo) ? bruto.motivo : '',
    tipoProduto: OPCOES.tipoProduto.includes(bruto.tipoProduto) ? bruto.tipoProduto : '',
    dataBase: typeof bruto.dataBase === 'string' ? bruto.dataBase : '',
    nota: OPCOES.nota.includes(bruto.nota) ? bruto.nota : '',
    embalagem: OPCOES.embalagem.includes(bruto.embalagem) ? bruto.embalagem : '',
    promessa: OPCOES.promessa.includes(bruto.promessa) ? bruto.promessa : '',
    situacao: OPCOES.situacao.includes(bruto.situacao) ? bruto.situacao : '',
    produto: textoSeguro(bruto.produto, 60),
    loja: textoSeguro(bruto.loja, 60),
    essencial: bruto.essencial === true,
    defeitoOculto: bruto.defeitoOculto === true,
  };
  return validarEntrada(entrada).length === 0 ? entrada : null;
}

// Parâmetros de URL aceitos: SÓ exemplo=1 (demonstração determinística
// dos gates visuais). Nenhum parâmetro muda regra, prazo ou veredito:
// link montado por terceiro não forja "dentro do prazo".
export function lerParametros(busca) {
  const params = new URLSearchParams(typeof busca === 'string' ? busca : '');
  return { exemplo: params.get('exemplo') === '1' };
}
