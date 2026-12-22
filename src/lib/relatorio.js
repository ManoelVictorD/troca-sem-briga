// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';
import { formatarData } from './regras.js';

const NIVEL = { grave: 'ESCALE', impeditivo: 'NÃO COBRE', atencao: 'CONFERIR', ok: 'A SEU FAVOR' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'TROCA SEM BRIGA - resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Produto: ${entrada.produto || 'não informado'}`,
    `Loja: ${entrada.loja || 'não informada'}`,
    `Onde comprou: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `Motivo: ${ROTULOS_OPCAO.motivo[entrada.motivo]}`,
    `Tipo do produto: ${ROTULOS_OPCAO.tipoProduto[entrada.tipoProduto]}`,
    `Data do recebimento: ${formatarData(entrada.dataBase)} (${resultado.prazo.decorridos} dia(s) decorridos)`,
    `Prazo do caso: ${resultado.prazo.rotulo}${resultado.prazo.limiteMin ? `, limite em ${formatarData(resultado.prazo.limiteMin)}` : ''}`,
    `Nota ou cupom: ${ROTULOS_OPCAO.nota[entrada.nota]}`,
    `Embalagem: ${ROTULOS_OPCAO.embalagem[entrada.embalagem]}`,
    `Promessa de troca: ${ROTULOS_OPCAO.promessa[entrada.promessa]}`,
    `Situação com a loja: ${ROTULOS_OPCAO.situacao[entrada.situacao]}`,
    '',
    'Regra por regra:',
  ];
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${formatarData(s.dataFonte)}]`);
  }
  linhas.push('', 'Lista de conferência antes de pedir:');
  for (const item of resultado.listaConferencia) linhas.push(`- ${item}`);
  linhas.push('', 'Texto pronto para pedir a troca:', resultado.textoPronto);
  linhas.push('', 'Roteiro:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.blocoEscalada) {
    linhas.push('', 'A loja recusou: como escalar:');
    for (const p of resultado.blocoEscalada) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com loja, Procon ou governo. Não decide pela loja e nunca pede senha ou CPF. Regras conferidas em ${formatarData(FRESCOR.atualizadoEm)}, com alertas dos Procons de 18/12/2026.`,
  );
  return linhas.join('\n');
}
