// dados.js - fatos, fontes e validade do Troca Sem Briga.
//
// Cada regra carrega fonte e data. O campo `validoAte` é a marca de
// frescor: o teste de frescor FALHA quando a data passa, obrigando
// reconferir as fontes antes de qualquer nova publicação. Regra
// vencida nunca é exibida como atual. Número que a fonte não publica
// não é inventado: aqui só entram os prazos declarados nas fontes.

export const FRESCOR = {
  atualizadoEm: '2026-12-22',
  // Janela curta de propósito: os alertas dos Procons são do Natal de
  // 2026; em março as fontes são reconferidas e a ferramenta é
  // atualizada ou aposentada com aviso.
  validoAte: '2027-03-22',
};

// Prazos em dias corridos, como declarados nas fontes abaixo.
export const PRAZOS = {
  arrependimento: 7,
  defeitoNaoDuravel: 30,
  defeitoDuravel: 90,
  consertoFornecedor: 30,
};

export const REGRAS = {
  arrependimento: {
    fonte: 'Procon de Passo Fundo (18/12/2026) e Código de Defesa do Consumidor, Lei 8.078/1990, art. 49: na compra fora do estabelecimento, como internet, telefone ou catálogo, o consumidor pode desistir em 7 dias corridos contados do recebimento, com devolução dos valores pagos',
    dataFonte: '2026-12-18',
  },
  defeito: {
    fonte: 'Procon Sorriso (dezembro/2026) e Código de Defesa do Consumidor, Lei 8.078/1990, arts. 18 e 26: defeito tem prazo de reclamação de 30 dias em produto não durável e de 90 dias em produto durável, contados da entrega ou, no defeito oculto, de quando ele aparece',
    dataFonte: '2026-12-18',
  },
  lojaFisica: {
    fonte: 'Procon de Passo Fundo (18/12/2026): a loja física não é obrigada a trocar produto sem defeito por tamanho, cor ou gosto; a troca nesses casos depende da política da loja ou do que foi prometido na venda',
    dataFonte: '2026-12-18',
  },
  promessa: {
    fonte: 'Código de Defesa do Consumidor, Lei 8.078/1990, art. 30: informação ou publicidade suficientemente precisa obriga o fornecedor e integra o contrato; cupom, etiqueta ou anúncio prometendo troca devem ser cumpridos nas condições anunciadas',
    dataFonte: '2026-12-18',
  },
  conserto: {
    fonte: 'Código de Defesa do Consumidor, Lei 8.078/1990, art. 18: no defeito, o fornecedor tem até 30 dias para consertar; se não consertar nesse prazo, o consumidor escolhe troca, devolução do valor ou abatimento, e produto essencial pode exigir solução imediata',
    dataFonte: '2026-12-18',
  },
  prova: {
    fonte: 'Orientação dos Procons nas compras de Natal (18/12/2026): guardar nota fiscal, cupom de troca, embalagem, etiqueta e acessórios facilita a troca e prova a compra; sem nota, extrato, comprovante de pagamento e registro do pedido também servem como prova',
    dataFonte: '2026-12-18',
  },
  escalada: {
    fonte: 'Orientação dos Procons (dezembro/2026): se a loja recusar um direito ou não responder, registre a reclamação no Procon da sua cidade e na plataforma consumidor.gov.br, guardando protocolo, fotos, nota e as mensagens trocadas',
    dataFonte: '2026-12-18',
  },
};

// Opções fechadas do formulário (valores estáveis; o rótulo que a
// pessoa lê vive no index.html e no relatório).
export const OPCOES = {
  canal: ['internet', 'fora-da-loja', 'loja-fisica'],
  motivo: ['arrependimento', 'defeito'],
  tipoProduto: ['duravel', 'nao-duravel', 'nao-sei'],
  nota: ['sim', 'nao', 'nao-sei'],
  embalagem: ['intacta', 'aberta', 'usado'],
  promessa: ['sim', 'nao', 'nao-sei'],
  situacao: ['ainda-nao', 'loja-recusou', 'ofereceu-credito'],
};

export const ROTULOS_OPCAO = {
  canal: {
    internet: 'Pela internet (site ou aplicativo)',
    'fora-da-loja': 'Fora da loja (telefone, catálogo ou vendedor)',
    'loja-fisica': 'Na loja física, vendo o produto',
  },
  motivo: {
    arrependimento: 'Tamanho, cor ou gosto (sem defeito)',
    defeito: 'Veio com defeito ou parou de funcionar',
  },
  tipoProduto: {
    duravel: 'Durável (roupa, eletro, brinquedo, móvel)',
    'nao-duravel': 'Não durável (alimento, cosmético, flor)',
    'nao-sei': 'Não sei classificar',
  },
  nota: {
    sim: 'Tenho nota fiscal ou cupom de troca',
    nao: 'Não tenho nota nem cupom',
    'nao-sei': 'Não sei onde está',
  },
  embalagem: {
    intacta: 'Embalagem e etiqueta intactas',
    aberta: 'Abri a embalagem, sem usar',
    usado: 'Já usei ou danifiquei alguma parte',
  },
  promessa: {
    sim: 'A loja prometeu troca (cupom, etiqueta ou anúncio)',
    nao: 'A loja não prometeu troca',
    'nao-sei': 'Não sei se prometeu',
  },
  situacao: {
    'ainda-nao': 'Ainda não pedi a troca',
    'loja-recusou': 'A loja já recusou',
    'ofereceu-credito': 'A loja ofereceu crédito ou vale',
  },
};
