// pwa.js - integracao com o sistema do aparelho instalado (ESP-07).
// Selo de contagem, armazenamento persistente e sincronizacao
// periodica como melhoria progressiva: sem suporte, o app segue
// igual, sem erro no console e sem promessa que a API nao cumpre.
// Nenhuma funcao acessa a rede nem envia dado da pessoa.

/**
 * Selo no icone do PWA instalado com a contagem real de pendencias
 * (conferencias salvas). Zerar limpa o selo, nunca deixa selo velho.
 * @param {any} nav navigator ou equivalente injetado em teste
 * @param {number} pendencias contagem real, nunca inflada
 * @returns {Promise<string>} selo, limpo, sem-suporte ou erro
 */
export async function atualizarSelo(nav, pendencias) {
  if (!nav || typeof nav.setAppBadge !== 'function') return 'sem-suporte';
  try {
    if (pendencias > 0) {
      await nav.setAppBadge(pendencias);
      return 'selo';
    }
    if (typeof nav.clearAppBadge === 'function') await nav.clearAppBadge();
    return 'limpo';
  } catch {
    return 'erro';
  }
}

/**
 * Armazenamento persistente pedido ao salvar dado critico no
 * aparelho, dentro do gesto da pessoa e fora do carregamento inicial.
 * @param {any} armazenamento navigator.storage ou equivalente
 * @returns {Promise<string>} ja-persistente, concedida, negada,
 * sem-suporte ou erro
 */
export async function pedirPersistencia(armazenamento) {
  if (!armazenamento || typeof armazenamento.persist !== 'function') return 'sem-suporte';
  try {
    if (typeof armazenamento.persisted === 'function' && (await armazenamento.persisted())) {
      return 'ja-persistente';
    }
    return (await armazenamento.persist()) ? 'concedida' : 'negada';
  } catch {
    return 'erro';
  }
}

/**
 * Estimativa de uso e cota do armazenamento local, para diagnostico.
 * @param {any} armazenamento navigator.storage ou equivalente
 * @returns {Promise<{uso: number, cota: number}|null>}
 */
export async function estimativaDeUso(armazenamento) {
  if (!armazenamento || typeof armazenamento.estimate !== 'function') return null;
  try {
    const e = await armazenamento.estimate();
    return { uso: e.usage ?? 0, cota: e.quota ?? 0 };
  } catch {
    return null;
  }
}

/**
 * Sincronizacao periodica do shell e das regras, com permissao
 * consultada antes e minInterval como piso, nunca promessa de horario.
 * @param {any} registro registro do service worker
 * @param {any} permissoes navigator.permissions ou equivalente
 * @returns {Promise<string>} registrado, sem-permissao, sem-suporte ou erro
 */
export async function registrarSyncPeriodico(registro, permissoes) {
  if (!registro?.periodicSync || typeof registro.periodicSync.register !== 'function') {
    return 'sem-suporte';
  }
  try {
    if (permissoes && typeof permissoes.query === 'function') {
      const permissao = await permissoes.query({ name: 'periodic-background-sync' });
      if (permissao.state !== 'granted') return 'sem-permissao';
    }
    await registro.periodicSync.register('regras-frescor', {
      minInterval: 24 * 60 * 60 * 1000,
    });
    return 'registrado';
  } catch {
    return 'erro';
  }
}
