// main.js - fiação da interface do Troca Sem Briga.
// Tudo local: nenhuma requisição de rede com dado do usuário, nenhum
// analytics, nenhuma telemetria. A página nunca decide pela loja nem
// pede senha ou CPF. O service worker só cacheia o shell.

import { avaliar } from './lib/regras.js';
import { lerParametros, textoSeguro } from './lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from './lib/store.js';
import { montarRelatorio } from './lib/relatorio.js';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from './ui.js';
import { atualizarSelo, pedirPersistencia, registrarSyncPeriodico } from './lib/pwa.js';

const $ = (id) => /** @type {HTMLInputElement} */ (document.getElementById(id));
const params = lerParametros(window.location.search);

function toast(mensagem) {
  const caixa = $('toast');
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  window.setTimeout(() => caixa.classList.remove('visivel'), 3200);
}

function radioValor(nome) {
  const marcado = document.querySelector(`input[name="${nome}"]:checked`);
  return marcado ? /** @type {HTMLInputElement} */ (marcado).value : '';
}

function marcarRadio(nome, valor) {
  for (const opcao of document.querySelectorAll(`input[name="${nome}"]`)) {
    /** @type {HTMLInputElement} */ (opcao).checked = /** @type {HTMLInputElement} */ (opcao).value === valor;
  }
}

function lerFormulario() {
  return {
    canal: radioValor('canal'),
    motivo: radioValor('motivo'),
    tipoProduto: radioValor('tipoProduto'),
    dataBase: $('data-base').value,
    nota: radioValor('nota'),
    embalagem: radioValor('embalagem'),
    promessa: radioValor('promessa'),
    situacao: radioValor('situacao'),
    produto: textoSeguro($('produto').value, 60),
    loja: textoSeguro($('loja').value, 60),
    essencial: $('essencial').checked,
    defeitoOculto: $('defeito-oculto').checked,
  };
}

function preencherFormulario(entrada) {
  marcarRadio('canal', entrada.canal);
  marcarRadio('motivo', entrada.motivo);
  marcarRadio('tipoProduto', entrada.tipoProduto);
  $('data-base').value = entrada.dataBase;
  marcarRadio('nota', entrada.nota);
  marcarRadio('embalagem', entrada.embalagem);
  marcarRadio('promessa', entrada.promessa);
  marcarRadio('situacao', entrada.situacao);
  $('produto').value = entrada.produto;
  $('loja').value = entrada.loja;
  $('essencial').checked = entrada.essencial;
  $('defeito-oculto').checked = entrada.defeitoOculto;
}

function consultar(entrada) {
  // View Transitions no mesmo documento como melhoria progressiva:
  // sem suporte ou com movimento reduzido, a troca é instantânea.
  const doc = /** @type {any} */ (document);
  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof doc.startViewTransition === 'function' && !reduzido) {
    const transicao = doc.startViewTransition(() => aplicarConsulta(entrada));
    // Transição abortada não é erro da pessoa nem do app: sem isto a
    // promessa rejeitada suja o console (baseline A39).
    transicao.ready.catch(() => {});
    transicao.updateCallbackDone.catch(() => {});
    transicao.finished.catch(() => {});
    return;
  }
  aplicarConsulta(entrada);
}

function aplicarConsulta(entrada) {
  const destino = $('resultado');
  const hojeISO = new Date().toISOString().slice(0, 10);
  const resultado = avaliar(entrada, hojeISO);
  destino.replaceChildren();
  if (!resultado.ok) {
    destino.append(montarErro(document, resultado.erros));
    return;
  }
  destino.append(montarResultado(document, entrada, resultado, {
    onSalvar: () => {
      const rotulo = `Troca: ${entrada.produto || 'presente'} - ${resultado.rotulo}`;
      const r = salvarCaso(window.localStorage, {
        id: `caso-${Date.now()}`,
        rotulo,
        salvoEm: new Date().toISOString(),
        entrada,
      });
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência salva neste aparelho.');
        // Persistência pedida no gesto de salvar: se o navegador
        // negar, avisa que exportar é o que guarda o histórico.
        pedirPersistencia(navigator.storage).then((estado) => {
          if (estado === 'negada') {
            toast('Salvo. Este navegador pode apagar dados locais sob pressão de espaço: exporte para guardar.');
          }
        });
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
    onCopiar: async () => {
      try {
        await navigator.clipboard.writeText(montarRelatorio(entrada, resultado));
        toast('Resumo copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Use Imprimir / PDF.');
      }
    },
    onCopiarTexto: async () => {
      try {
        await navigator.clipboard.writeText(resultado.textoPronto);
        toast('Texto pronto copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Selecione o texto e copie.');
      }
    },
    onImprimir: () => window.print(),
  }));
}

function mostrarErroSalvos(mensagem) {
  const caixa = $('erro-salvos');
  caixa.textContent = mensagem;
  caixa.hidden = !mensagem;
}

function renderizarSalvos() {
  const destino = $('lista-salvos');
  const casos = lerCasos(window.localStorage);
  // Selo do ícone instalado com a contagem real de salvos; zero limpa.
  atualizarSelo(/** @type {any} */ (navigator), casos.length);
  destino.replaceChildren(montarSalvos(document, casos, {
    onAbrir: (caso) => {
      preencherFormulario(caso.entrada);
      consultar(caso.entrada);
      document.getElementById('conferir').scrollIntoView({ behavior: 'smooth' });
    },
    onApagar: (caso) => {
      const r = apagarCaso(window.localStorage, caso.id);
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência apagada deste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
  }));
}

function iniciar() {
  $('resultado').replaceChildren(montarVazio(document));
  $('resultado').setAttribute('aria-busy', 'false');
  renderizarSalvos();

  $('form-conferencia').addEventListener('submit', (evento) => {
    evento.preventDefault();
    consultar(lerFormulario());
  });

  $('botao-exemplo').addEventListener('click', () => {
    // Exemplo típico do presente de Natal comprado pela internet:
    // camiseta do tamanho errado, recebida em 19/12, dentro dos 7
    // dias de arrependimento, com cupom e embalagem intacta.
    const exemplo = {
      canal: 'internet',
      motivo: 'arrependimento',
      tipoProduto: 'duravel',
      dataBase: '2026-12-19',
      nota: 'sim',
      embalagem: 'intacta',
      promessa: 'nao-sei',
      situacao: 'ainda-nao',
      produto: 'camiseta tamanho M',
      loja: '',
      essencial: false,
      defeitoOculto: false,
    };
    preencherFormulario(exemplo);
    consultar(exemplo);
  });

  $('exportar').addEventListener('click', () => {
    const blob = new Blob([exportarCasos(lerCasos(window.localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'troca-sem-briga-salvos.json';
    link.click();
    URL.revokeObjectURL(url);
  });

  $('importar').addEventListener('change', async (evento) => {
    const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
    if (!arquivo) return;
    const lista = $('lista-salvos');
    if (arquivo.size > 200000) {
      mostrarErroSalvos('Arquivo grande demais para importar (limite de 200 mil caracteres).');
      /** @type {HTMLInputElement} */ (evento.target).value = '';
      return;
    }
    lista.setAttribute('aria-busy', 'true');
    lista.replaceChildren(montarCarregando(document, 'Carregando conferências importadas…'));
    const texto = await arquivo.text();
    const r = importarCasos(texto);
    lista.setAttribute('aria-busy', 'false');
    if (!r.ok) {
      mostrarErroSalvos(r.erro);
      renderizarSalvos();
      return;
    }
    mostrarErroSalvos('');
    for (const caso of r.casos) salvarCaso(window.localStorage, caso);
    renderizarSalvos();
    toast('Conferências importadas para este aparelho.');
    /** @type {HTMLInputElement} */ (evento.target).value = '';
  });

  if (params.exemplo) $('botao-exemplo').click();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then((registro) => {
      registrarSyncPeriodico(registro, navigator.permissions);
    }).catch(() => {
      // Offline é melhoria, não requisito: sem SW o app segue íntegro.
    });
  }
}

iniciar();
