// regras.js - o motor de conferência do Troca Sem Briga.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa sabe
// do próprio caso (onde comprou, motivo, tipo do produto, data do
// recebimento, nota, embalagem, promessa da loja e situação) e a
// saída é o veredito regra por regra, o prazo calculado com a data
// limite, a lista de conferência, o roteiro e o texto pronto para
// pedir a troca, cada item com a fonte da regra. Nada aqui decide
// pela loja nem pelo Procon: quem confirma é a loja e, na recusa, o
// Procon da cidade.

import { REGRAS, OPCOES, PRAZOS } from './dados.js';

export const ROTULOS_VEREDITO = {
  'dentro-do-prazo': 'DENTRO DO PRAZO: PEÇA A TROCA OU A DEVOLUÇÃO',
  'promessa-da-loja': 'A LOJA PROMETEU TROCA: COBRE A PROMESSA',
  'acordo-com-a-loja': 'LOJA FÍSICA NÃO É OBRIGADA: NEGOCIE O ACORDO',
  'confira-o-prazo': 'CONFIRA O CUPOM E O TIPO DO PRODUTO',
  'prazo-vencido': 'PRAZO DA REGRA GERAL JÁ PASSOU: VEJA OS OUTROS CAMINHOS',
};

// Data ISO válida de verdade (AAAA-MM-DD, dia existente no calendário,
// ano plausível). Data inventada por arquivo importado vira erro
// legível, nunca prazo absurdo.
export function dataValida(iso) {
  if (typeof iso !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (ano < 2000 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

// Dias entre duas datas ISO (AAAA-MM-DD), sem fuso: só o calendário.
export function diasEntre(deISO, ateISO) {
  if (!dataValida(deISO) || !dataValida(ateISO)) return null;
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  return Math.round((ate - de) / 86400000);
}

// Soma dias corridos a uma data ISO. O dia do recebimento não entra
// na conta: recebimento em 19/12 mais 7 dias corridos limita em 26/12.
export function somarDias(iso, dias) {
  if (!dataValida(iso) || !Number.isInteger(dias)) return null;
  const d = new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

export function formatarData(iso) {
  if (!dataValida(iso)) return '';
  return iso.split('-').reverse().join('/');
}

// O prazo que vale para o caso, com limite mínimo e máximo quando o
// tipo do produto é incerto. Sem prazo legal (loja física, tamanho
// ou cor), dias vem null e quem manda é a promessa ou o acordo.
export function prazoAplicavel(entrada) {
  if (entrada.motivo === 'arrependimento') {
    if (entrada.canal !== 'loja-fisica') {
      const dias = PRAZOS.arrependimento;
      return {
        tipo: 'arrependimento', diasMin: dias, diasMax: dias,
        limiteMin: somarDias(entrada.dataBase, dias),
        limiteMax: somarDias(entrada.dataBase, dias),
        rotulo: '7 dias corridos do recebimento (arrependimento fora da loja)',
      };
    }
    if (entrada.promessa === 'sim') {
      return { tipo: 'promessa', diasMin: null, diasMax: null, limiteMin: null, limiteMax: null, rotulo: 'prazo da promessa da loja (cupom, etiqueta ou anúncio)' };
    }
    if (entrada.promessa === 'nao-sei') {
      return { tipo: 'indefinido', diasMin: null, diasMax: null, limiteMin: null, limiteMax: null, rotulo: 'confira o cupom: sem promessa, loja física não é obrigada' };
    }
    return { tipo: 'acordo', diasMin: null, diasMax: null, limiteMin: null, limiteMax: null, rotulo: 'sem prazo legal: troca por acordo com a loja' };
  }
  if (entrada.tipoProduto === 'duravel') {
    const dias = PRAZOS.defeitoDuravel;
    return {
      tipo: 'defeito', diasMin: dias, diasMax: dias,
      limiteMin: somarDias(entrada.dataBase, dias),
      limiteMax: somarDias(entrada.dataBase, dias),
      rotulo: '90 dias para reclamar do defeito (produto durável)',
    };
  }
  if (entrada.tipoProduto === 'nao-duravel') {
    const dias = PRAZOS.defeitoNaoDuravel;
    return {
      tipo: 'defeito', diasMin: dias, diasMax: dias,
      limiteMin: somarDias(entrada.dataBase, dias),
      limiteMax: somarDias(entrada.dataBase, dias),
      rotulo: '30 dias para reclamar do defeito (produto não durável)',
    };
  }
  return {
    tipo: 'defeito-incerto',
    diasMin: PRAZOS.defeitoNaoDuravel, diasMax: PRAZOS.defeitoDuravel,
    limiteMin: somarDias(entrada.dataBase, PRAZOS.defeitoNaoDuravel),
    limiteMax: somarDias(entrada.dataBase, PRAZOS.defeitoDuravel),
    rotulo: '30 dias se não durável, 90 dias se durável (confira o tipo)',
  };
}

export function validarEntrada(entrada) {
  const erros = [];
  if (!entrada || typeof entrada !== 'object') return ['Preencha a conferência para ver o resultado.'];
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte onde o presente foi comprado: internet, fora da loja ou loja física.');
  if (!OPCOES.motivo.includes(entrada.motivo)) erros.push('Conte o motivo: tamanho, cor ou gosto, ou defeito.');
  if (!OPCOES.tipoProduto.includes(entrada.tipoProduto)) erros.push('Conte se o produto é durável ou não durável, ou marque que não sabe.');
  if (!dataValida(entrada.dataBase)) erros.push('Informe a data do recebimento no formato válido, por exemplo 25/12/2026.');
  if (!OPCOES.nota.includes(entrada.nota)) erros.push('Conte se você tem a nota fiscal ou o cupom de troca.');
  if (!OPCOES.embalagem.includes(entrada.embalagem)) erros.push('Conte como estão a embalagem e a etiqueta.');
  if (!OPCOES.promessa.includes(entrada.promessa)) erros.push('Conte se a loja prometeu troca no cupom, na etiqueta ou no anúncio.');
  if (!OPCOES.situacao.includes(entrada.situacao)) erros.push('Conte se você já pediu a troca e o que a loja respondeu.');
  if (typeof entrada.produto !== 'string' || entrada.produto.length > 60) erros.push('O nome do produto deve ter até 60 caracteres.');
  if (typeof entrada.loja !== 'string' || entrada.loja.length > 60) erros.push('O nome da loja deve ter até 60 caracteres.');
  return erros;
}

function sinal(id, nivel, titulo, detalhe, regra) {
  return { id, nivel, titulo, detalhe, fonte: regra.fonte, dataFonte: regra.dataFonte };
}

// Avalia o caso. Níveis: 'ok' (regra a seu favor), 'atencao' (ponto
// a conferir ou preparar), 'impeditivo' (regra geral não cobre) e
// 'grave' (recusa de direito claro, hora de escalar). `hojeISO` é
// injetável para teste determinístico.
export function avaliar(entrada, hojeISO = '2026-12-22') {
  const erros = validarEntrada(entrada);
  if (erros.length) return { ok: false, erros };
  if (dataValida(hojeISO) && diasEntre(entrada.dataBase, hojeISO) < 0) {
    return { ok: false, erros: ['A data do recebimento está no futuro. Confira a data e tente de novo.'] };
  }

  const prazo = prazoAplicavel(entrada);
  const decorridos = diasEntre(entrada.dataBase, hojeISO);
  const restantesMin = prazo.limiteMin ? diasEntre(hojeISO, prazo.limiteMin) : null;
  const restantesMax = prazo.limiteMax ? diasEntre(hojeISO, prazo.limiteMax) : null;
  const sinais = [];

  if (entrada.motivo === 'arrependimento' && entrada.canal !== 'loja-fisica') {
    sinais.push(sinal('regra', 'ok', 'Compra fora da loja: arrependimento em 7 dias',
      'Quem compra pela internet, telefone ou catálogo pode desistir em 7 dias corridos contados do recebimento, sem precisar justificar, com devolução dos valores pagos. Guarde o comprovante de envio da devolução.', REGRAS.arrependimento));
  } else if (entrada.motivo === 'arrependimento') {
    sinais.push(sinal('regra', entrada.promessa === 'sim' ? 'ok' : 'impeditivo', 'Loja física não é obrigada a trocar tamanho ou cor',
      'Produto sem defeito comprado na loja física não tem troca obrigatória por tamanho, cor ou gosto. O que pode obrigar é a promessa da loja no cupom, na etiqueta ou no anúncio, ou a política de troca dela.', REGRAS.lojaFisica));
  } else {
    sinais.push(sinal('regra', 'ok', 'Defeito tem prazo próprio: 30 ou 90 dias',
      'Produto com defeito pode ser reclamado em 30 dias se não durável e em 90 dias se durável, contados da entrega. No defeito oculto, que só aparece depois, a contagem começa quando ele aparece.', REGRAS.defeito));
  }

  if (prazo.tipo === 'arrependimento' || prazo.tipo === 'defeito' || prazo.tipo === 'defeito-incerto') {
    if (restantesMax < 0) {
      sinais.push(sinal('prazo', 'impeditivo', `Prazo da regra geral venceu em ${formatarData(prazo.limiteMax)}`,
        'A data limite calculada já passou. Ainda podem valer garantia contratual do fabricante, promessa da loja, defeito oculto descoberto depois ou acordo: confira esses caminhos antes de desistir.', REGRAS.defeito));
    } else if (prazo.tipo === 'defeito-incerto' && restantesMin < 0) {
      sinais.push(sinal('prazo', 'atencao', 'Só está dentro se o produto for durável',
        `Passaram ${decorridos} dias: o limite de 30 dias do não durável venceu em ${formatarData(prazo.limiteMin)}, mas o de 90 dias do durável vai até ${formatarData(prazo.limiteMax)}. Roupa, eletro, brinquedo e móvel são duráveis; alimento e cosmético, não.`, REGRAS.defeito));
    } else if (restantesMin === 0) {
      sinais.push(sinal('prazo', 'atencao', `Hoje é o último dia: ${formatarData(prazo.limiteMin)}`,
        'O prazo calculado termina hoje. Peça a troca ou registre a reclamação hoje mesmo, por canal que gere protocolo, e guarde a prova do pedido dentro do prazo.', REGRAS.arrependimento));
    } else {
      sinais.push(sinal('prazo', 'ok', `Dentro do prazo até ${formatarData(prazo.limiteMin)} (faltam ${restantesMin} dia(s))`,
        `Recebido em ${formatarData(entrada.dataBase)}, com ${decorridos} dia(s) decorridos. Não deixe para o último dia: peça a troca com a nota e o produto preparados e guarde o protocolo.`, REGRAS.arrependimento));
    }
  } else if (prazo.tipo === 'promessa') {
    sinais.push(sinal('prazo', 'ok', 'Vale o prazo da promessa da loja',
      'Confira no cupom, na etiqueta ou no anúncio até quando a troca prometida vale e em quais condições. Promessa precisa obriga a loja: leve a prova da promessa junto com o produto.', REGRAS.promessa));
  } else if (prazo.tipo === 'indefinido') {
    sinais.push(sinal('prazo', 'atencao', 'Confira o cupom antes de ir à loja',
      'Se o cupom, a etiqueta ou o anúncio prometeu troca, a loja tem que cumprir. Se não prometeu nada, a troca por tamanho ou cor na loja física é acordo, não obrigação. Olhe a embalagem e pergunte a quem deu o presente.', REGRAS.promessa));
  } else {
    sinais.push(sinal('prazo', 'atencao', 'Sem prazo legal: quanto antes, melhor o acordo',
      'Como a troca depende da boa vontade da loja, vá logo, com embalagem e etiqueta intactas e o cupom na mão. Loja costuma trocar por crédito ou outro tamanho quando o produto volta como novo.', REGRAS.lojaFisica));
  }

  if (entrada.nota === 'sim') {
    sinais.push(sinal('nota', 'ok', 'Nota ou cupom na mão',
      'A prova da compra está pronta. Leve a nota fiscal ou o cupom de troca junto com o produto e um documento com foto.', REGRAS.prova));
  } else if (entrada.nota === 'nao') {
    sinais.push(sinal('nota', 'atencao', 'Sem nota: junte outra prova da compra',
      'Extrato do cartão, comprovante de Pix, e-mail do pedido e registro da compra no aplicativo também provam a compra. Quem deu o presente pode pedir a segunda via ou o cupom de troca à loja.', REGRAS.prova));
  } else {
    sinais.push(sinal('nota', 'atencao', 'Procure a nota ou o cupom de troca',
      'Olhe dentro da caixa, da sacola e do cartão do presente: o cupom de troca costuma vir junto. Sem ele, junte extrato ou comprovante de pagamento como prova.', REGRAS.prova));
  }

  if (entrada.embalagem === 'intacta') {
    sinais.push(sinal('embalagem', 'ok', 'Embalagem e etiqueta intactas',
      'Produto como novo facilita qualquer troca, inclusive o acordo na loja física. Não retire etiqueta nem lacre antes de resolver.', REGRAS.prova));
  } else if (entrada.embalagem === 'aberta') {
    sinais.push(sinal('embalagem', 'atencao', 'Embalagem aberta, sem uso',
      'Abrir para conferir não cancela o direito de arrependimento nem a reclamação de defeito. Leve tudo que veio na caixa, acessórios e manuais incluídos.', REGRAS.prova));
  } else {
    sinais.push(sinal('embalagem', 'atencao', 'Produto usado ou danificado complica',
      'Uso além do necessário para conferir pode gerar discussão na devolução por arrependimento e no acordo da loja física. No defeito, o uso normal não cancela a reclamação: fotografe o problema e guarde acessórios e nota.', REGRAS.prova));
  }

  if (entrada.promessa === 'sim') {
    sinais.push(sinal('promessa', 'ok', 'Promessa de troca obriga a loja',
      'Cupom, etiqueta ou anúncio prometendo troca integra o contrato. Fotografe a promessa antes de entregar qualquer papel à loja e cobre nas condições anunciadas.', REGRAS.promessa));
  } else if (entrada.promessa === 'nao-sei' && entrada.canal === 'loja-fisica' && entrada.motivo === 'arrependimento') {
    sinais.push(sinal('promessa', 'atencao', 'A promessa é o que decide aqui',
      'Na loja física, tamanho e cor só obrigam se houve promessa. Confira cupom, etiqueta, sacola e anúncio da época da compra antes de concluir que não tem direito.', REGRAS.promessa));
  }

  if (entrada.motivo === 'defeito' && entrada.essencial === true) {
    sinais.push(sinal('essencial', 'ok', 'Produto essencial: solução imediata',
      'Quando o produto é essencial ou o conserto compromete o uso, a solução pode ser imediata, sem esperar o prazo de conserto. Explique por que ele é essencial e registre o pedido por escrito.', REGRAS.conserto));
  }
  if (entrada.motivo === 'defeito' && entrada.defeitoOculto === true) {
    sinais.push(sinal('oculto', 'ok', 'Defeito oculto conta de quando aparece',
      'Se o defeito só apareceu depois do uso, o prazo de reclamação conta da descoberta. Anote quando percebeu, fotografe e guarde qualquer registro dessa data.', REGRAS.defeito));
  }
  if (entrada.motivo === 'defeito') {
    sinais.push(sinal('conserto', 'atencao', 'A loja pode consertar em até 30 dias',
      'No defeito, o fornecedor tem até 30 dias para consertar, contados da entrega para reparo. Se não consertar, você escolhe troca, devolução do valor ou abatimento. Exija ordem de serviço com data.', REGRAS.conserto));
  }

  const direitoClaro = (prazo.tipo === 'arrependimento' || prazo.tipo === 'defeito' || prazo.tipo === 'promessa')
    && (restantesMax === null || restantesMax >= 0);
  if (entrada.situacao === 'loja-recusou') {
    sinais.push(sinal('situacao', direitoClaro ? 'grave' : 'atencao',
      direitoClaro ? 'Recusa de direito claro: escale com protocolo' : 'Recusa registrada: junte a prova e negocie ou escale',
      'Peça a recusa por escrito ou anote data, horário, canal e nome de quem atendeu. Com protocolo, nota, fotos e mensagens, registre no Procon da sua cidade e em consumidor.gov.br.', REGRAS.escalada));
  } else if (entrada.situacao === 'ofereceu-credito') {
    sinais.push(sinal('situacao', 'atencao', 'Crédito ou vale: aceite só se servir para você',
      direitoClaro
        ? 'Dentro do prazo da regra, crédito não é a única saída: no arrependimento cabe devolução do valor e, no defeito sem conserto, a escolha é sua. Aceite vale só se o valor e a validade compensarem, por escrito.'
        : 'Sem obrigação legal de troca, crédito ou vale pode ser um bom acordo. Confira valor, validade e se vale para qualquer produto, e peça as condições por escrito.', REGRAS.escalada));
  } else {
    sinais.push(sinal('situacao', 'ok', 'Ainda não pediu: chegue preparado',
      'Leve produto, nota ou cupom, embalagem, acessórios e documento. Peça com calma, cite a regra que vale para o seu caso e guarde o protocolo do atendimento.', REGRAS.prova));
  }

  const impeditivos = sinais.filter((s) => s.nivel === 'impeditivo').length;
  const atencoes = sinais.filter((s) => s.nivel === 'atencao').length;
  const graves = sinais.filter((s) => s.nivel === 'grave').length;
  const cumpridos = sinais.filter((s) => s.nivel === 'ok').length;

  let veredito;
  if (prazo.tipo === 'acordo') veredito = 'acordo-com-a-loja';
  else if (prazo.tipo === 'promessa') veredito = 'promessa-da-loja';
  else if (prazo.tipo === 'indefinido') veredito = 'confira-o-prazo';
  else if (restantesMax < 0) veredito = 'prazo-vencido';
  else if (prazo.tipo === 'defeito-incerto' && restantesMin < 0) veredito = 'confira-o-prazo';
  else veredito = 'dentro-do-prazo';

  const listaConferencia = [
    entrada.nota === 'sim' ? 'Nota fiscal ou cupom de troca (já tem: leve junto)' : 'Nota, cupom de troca ou outra prova da compra (extrato, Pix, e-mail do pedido)',
    entrada.embalagem === 'intacta' ? 'Embalagem e etiqueta intactas (não retire nada)' : 'Embalagem, etiqueta, acessórios e manuais que vieram na caixa',
    'Documento oficial com foto',
    entrada.motivo === 'defeito' ? 'Fotos ou vídeo curto mostrando o defeito, com a data em que percebeu' : 'Produto sem uso além do necessário para conferir tamanho e cor',
    entrada.promessa === 'sim' ? 'Foto da promessa de troca (cupom, etiqueta ou anúncio) guardada no celular' : 'Anotação da regra que vale para o seu caso e da data limite',
    'Protocolo do atendimento: anote data, horário, canal e nome de quem atender',
  ];

  const roteiro = [
    'Separe produto, nota ou cupom, embalagem, acessórios e documento. Fotografe o produto e a promessa de troca, se houver.',
    prazo.limiteMin
      ? `Peça a troca ou a devolução até ${formatarData(prazo.limiteMin)}, por canal que gere protocolo. Não deixe para o último dia.`
      : 'Peça a troca logo, com calma e com a prova da promessa ou do acordo na mão. Quanto antes, maior a chance de resolver no balcão.',
    entrada.motivo === 'defeito'
      ? 'Se a loja ficar com o produto para conserto, exija ordem de serviço com data: o fornecedor tem até 30 dias para consertar, senão a escolha entre troca e devolução é sua.'
      : 'Na devolução por arrependimento, guarde o comprovante de postagem ou de coleta e confira a devolução dos valores pagos no mesmo meio de pagamento.',
    'Se oferecerem crédito ou vale, confira valor e validade por escrito e aceite só se servir para você.',
    'Se recusarem um direito ou não responderem, registre no Procon da sua cidade e em consumidor.gov.br com protocolo, nota, fotos e mensagens.',
  ];

  const alertas = [
    'Esta página é educativa e não decide pela loja nem pelo Procon. A regra citada vale para o caso descrito; garantia contratual e promessa da loja podem dar caminho além dela.',
    'Nunca informe senha, código de confirmação ou pague taxa para trocar presente. Loja séria não cobra para cumprir troca ou devolução devida.',
    'Guarde protocolo de tudo: pedido dentro do prazo, postagem da devolução, ordem de serviço e resposta da loja.',
    'Produto de presente também tem direito: quem ganhou pode reclamar do defeito e usar o cupom de troca, mesmo sem ter pago.',
  ];

  const blocoEscalada = entrada.situacao === 'loja-recusou'
    ? [
      { titulo: 'Peça a recusa por escrito', detalhe: 'Se não derem por escrito, anote data, horário, canal e nome de quem atendeu, e guarde prints da conversa.', fonte: REGRAS.escalada.fonte, dataFonte: REGRAS.escalada.dataFonte },
      { titulo: 'Registre no Procon e em consumidor.gov.br', detalhe: 'Leve nota ou prova da compra, fotos do produto e do defeito, a promessa de troca se houver e o protocolo da loja.', fonte: REGRAS.escalada.fonte, dataFonte: REGRAS.escalada.dataFonte },
      { titulo: 'Não entregue o produto sem recibo', detalhe: 'Se a loja ficar com o produto, exija recibo ou ordem de serviço com data, descrição e prazo de retorno.', fonte: REGRAS.prova.fonte, dataFonte: REGRAS.prova.dataFonte },
    ]
    : null;

  const produtoTexto = entrada.produto || 'o produto';
  const lojaTexto = entrada.loja ? ` na loja ${entrada.loja}` : '';
  const pedido = entrada.motivo === 'defeito'
    ? 'a solução do defeito, com ordem de serviço datada, e, se não houver conserto em até 30 dias, a troca ou a devolução do valor, conforme o art. 18 do Código de Defesa do Consumidor'
    : prazo.tipo === 'arrependimento'
      ? 'a devolução do produto e dos valores pagos, conforme o art. 49 do Código de Defesa do Consumidor, que permite desistir em 7 dias corridos do recebimento na compra fora do estabelecimento'
      : prazo.tipo === 'promessa'
        ? 'a troca prometida no cupom, na etiqueta ou no anúncio da venda, conforme o art. 30 do Código de Defesa do Consumidor'
        : 'a troca por outro tamanho ou cor, ou crédito no valor do produto, como acordo de boa vontade, já que a compra foi na loja física';
  const textoPronto = [
    `Olá, tudo bem? Recebi ${produtoTexto}${lojaTexto} em ${formatarData(entrada.dataBase)} e preciso resolver a troca sem briga.`,
    `Peço ${pedido}.`,
    prazo.limiteMin ? `Pela regra do meu caso, o prazo vai até ${formatarData(prazo.limiteMin)}, e estou pedindo dentro dele.` : 'Estou com o produto, a embalagem e a prova da compra preparados para entregar.',
    'Podem me passar o passo a passo e o número de protocolo deste atendimento, por favor? Obrigado.',
  ].join(' ');

  return {
    ok: true,
    veredito,
    rotulo: ROTULOS_VEREDITO[veredito],
    sinais,
    cumpridos,
    atencoes,
    impeditivos,
    graves,
    prazo: {
      tipo: prazo.tipo,
      rotulo: prazo.rotulo,
      diasMin: prazo.diasMin,
      diasMax: prazo.diasMax,
      limiteMin: prazo.limiteMin,
      limiteMax: prazo.limiteMax,
      decorridos,
      restantesMin,
      restantesMax,
      vencido: restantesMax !== null && restantesMax < 0,
    },
    listaConferencia,
    roteiro,
    alertas,
    blocoEscalada,
    textoPronto,
  };
}
