// golden.test.js - textos exatos que a pessoa lê: vereditos, sinais,
// roteiro, texto pronto e relatório. Mudança de texto aqui é mudança
// de produto e passa por revisão, nunca por acidente.
import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';

const base = {
  canal: 'internet', motivo: 'arrependimento', tipoProduto: 'duravel',
  dataBase: '2026-12-19', nota: 'sim', embalagem: 'intacta',
  promessa: 'nao-sei', situacao: 'ainda-nao',
  produto: 'camiseta tamanho M', loja: '', essencial: false, defeitoOculto: false,
};
const porId = (r) => Object.fromEntries(r.sinais.map((s) => [s.id, s]));

describe('golden: exemplo dentro do prazo', () => {
  const r = avaliar(base, '2026-12-22');
  it('sinais exatos', () => {
    const por = porId(r);
    expect(por.regra.titulo).toBe('Compra fora da loja: arrependimento em 7 dias');
    expect(por.regra.detalhe).toBe('Quem compra pela internet, telefone ou catálogo pode desistir em 7 dias corridos contados do recebimento, sem precisar justificar, com devolução dos valores pagos. Guarde o comprovante de envio da devolução.');
    expect(por.prazo.titulo).toBe('Dentro do prazo até 26/12/2026 (faltam 4 dia(s))');
    expect(por.nota.titulo).toBe('Nota ou cupom na mão');
    expect(por.embalagem.titulo).toBe('Embalagem e etiqueta intactas');
    expect(por.situacao.titulo).toBe('Ainda não pediu: chegue preparado');
    expect(por.regra.fonte).toContain('Procon de Passo Fundo (18/12/2026)');
    expect(por.regra.fonte).toContain('art. 49');
  });
  it('lista de conferência exata', () => {
    expect(r.listaConferencia).toEqual([
      'Nota fiscal ou cupom de troca (já tem: leve junto)',
      'Embalagem e etiqueta intactas (não retire nada)',
      'Documento oficial com foto',
      'Produto sem uso além do necessário para conferir tamanho e cor',
      'Anotação da regra que vale para o seu caso e da data limite',
      'Protocolo do atendimento: anote data, horário, canal e nome de quem atender',
    ]);
  });
  it('texto pronto exato', () => {
    expect(r.textoPronto).toBe('Olá, tudo bem? Recebi camiseta tamanho M em 19/12/2026 e preciso resolver a troca sem briga. Peço a devolução do produto e dos valores pagos, conforme o art. 49 do Código de Defesa do Consumidor, que permite desistir em 7 dias corridos do recebimento na compra fora do estabelecimento. Pela regra do meu caso, o prazo vai até 26/12/2026, e estou pedindo dentro dele. Podem me passar o passo a passo e o número de protocolo deste atendimento, por favor? Obrigado.');
  });
  it('roteiro exato', () => {
    expect(r.roteiro).toEqual([
      'Separe produto, nota ou cupom, embalagem, acessórios e documento. Fotografe o produto e a promessa de troca, se houver.',
      'Peça a troca ou a devolução até 26/12/2026, por canal que gere protocolo. Não deixe para o último dia.',
      'Na devolução por arrependimento, guarde o comprovante de postagem ou de coleta e confira a devolução dos valores pagos no mesmo meio de pagamento.',
      'Se oferecerem crédito ou vale, confira valor e validade por escrito e aceite só se servir para você.',
      'Se recusarem um direito ou não responderem, registre no Procon da sua cidade e em consumidor.gov.br com protocolo, nota, fotos e mensagens.',
    ]);
  });
});

describe('golden: outros vereditos', () => {
  it('acordo na loja física', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'nao', produto: '', loja: 'Loja do Centro' }, '2026-12-22');
    expect(r.rotulo).toBe('LOJA FÍSICA NÃO É OBRIGADA: NEGOCIE O ACORDO');
    expect(r.textoPronto).toContain('Recebi o produto na loja Loja do Centro em 19/12/2026');
    expect(r.textoPronto).toContain('acordo de boa vontade');
    expect(porId(r).regra.detalhe).toContain('não tem troca obrigatória por tamanho, cor ou gosto');
  });
  it('promessa da loja', () => {
    const r = avaliar({ ...base, canal: 'loja-fisica', promessa: 'sim' }, '2026-12-22');
    expect(r.rotulo).toBe('A LOJA PROMETEU TROCA: COBRE A PROMESSA');
    expect(porId(r).prazo.titulo).toBe('Vale o prazo da promessa da loja');
  });
  it('defeito com escalada', () => {
    const r = avaliar({ ...base, motivo: 'defeito', situacao: 'loja-recusou' }, '2026-12-22');
    expect(r.blocoEscalada.map((p) => p.titulo)).toEqual([
      'Peça a recusa por escrito',
      'Registre no Procon e em consumidor.gov.br',
      'Não entregue o produto sem recibo',
    ]);
    expect(r.roteiro[2]).toContain('ordem de serviço com data');
  });
  it('erros de validação exatos', () => {
    expect(validarEntrada({})).toEqual([
      'Conte onde o presente foi comprado: internet, fora da loja ou loja física.',
      'Conte o motivo: tamanho, cor ou gosto, ou defeito.',
      'Conte se o produto é durável ou não durável, ou marque que não sabe.',
      'Informe a data do recebimento no formato válido, por exemplo 25/12/2026.',
      'Conte se você tem a nota fiscal ou o cupom de troca.',
      'Conte como estão a embalagem e a etiqueta.',
      'Conte se a loja prometeu troca no cupom, na etiqueta ou no anúncio.',
      'Conte se você já pediu a troca e o que a loja respondeu.',
      'O nome do produto deve ter até 60 caracteres.',
      'O nome da loja deve ter até 60 caracteres.',
    ]);
  });
});

describe('golden: relatório', () => {
  it('cabeçalho e linhas do caso', () => {
    const texto = montarRelatorio(base, avaliar(base, '2026-12-22'));
    const linhas = texto.split('\n');
    expect(linhas[0]).toBe('TROCA SEM BRIGA - resumo da conferência');
    expect(linhas).toContain('Veredito: DENTRO DO PRAZO: PEÇA A TROCA OU A DEVOLUÇÃO');
    expect(linhas).toContain('Produto: camiseta tamanho M');
    expect(linhas).toContain('Loja: não informada');
    expect(linhas).toContain('Onde comprou: Pela internet (site ou aplicativo)');
    expect(linhas).toContain('Data do recebimento: 19/12/2026 (3 dia(s) decorridos)');
    expect(texto).toContain('Texto pronto para pedir a troca:');
    expect(texto).toContain('nunca pede senha ou CPF');
    expect(texto).toContain('alertas dos Procons de 18/12/2026');
    expect(texto).not.toContain('\u2014');
  });
  it('relatório de resultado inválido é vazio', () => {
    expect(montarRelatorio(base, { ok: false })).toBe('');
    expect(montarRelatorio(base, null)).toBe('');
  });
  it('relatório com escalada e loja nomeada', () => {
    const e = { ...base, loja: 'Loja do Centro', situacao: 'loja-recusou' };
    const texto = montarRelatorio(e, avaliar(e, '2026-12-22'));
    expect(texto).toContain('Loja: Loja do Centro');
    expect(texto).toContain('A loja recusou: como escalar:');
    expect(texto).toContain('[ESCALE]');
  });
});
