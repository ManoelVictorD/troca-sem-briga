// pwa.js - selo, persistência e sync periódico (ESP-07) como melhoria
// progressiva: sem suporte o app segue igual, sem erro no console e
// sem rede nem dado da pessoa. Funções recebem o objeto do navegador
// injetado para teste determinístico de cada ramo.

/** @param {any} nav @param {number} pendencias */
export async function atualizarSelo(nav, pendencias) {
  if (!nav || typeof nav.setAppBadge !== 'function') return 'sem-suporte';
  try {
    if (pendencias > 0) { await nav.setAppBadge(pendencias); return 'selo'; }
    if (typeof nav.clearAppBadge === 'function') await nav.clearAppBadge();
    return 'limpo';
  } catch { return 'erro'; }
}

/** @param {any} armazenamento navigator.storage */
export async function pedirPersistencia(armazenamento) {
  if (!armazenamento || typeof armazenamento.persist !== 'function') return 'sem-suporte';
  try {
    if (typeof armazenamento.persisted === 'function' && await armazenamento.persisted()) {
      return 'ja-persistente';
    }
    return await armazenamento.persist() ? 'concedida' : 'negada';
  } catch { return 'erro'; }
}

/** @param {any} armazenamento navigator.storage */
export async function estimativaDeUso(armazenamento) {
  if (!armazenamento || typeof armazenamento.estimate !== 'function') return null;
  try {
    const e = await armazenamento.estimate();
    return { uso: e.usage ?? 0, cota: e.quota ?? 0 };
  } catch { return null; }
}

/** @param {any} registro service worker @param {any} permissoes */
export async function registrarSyncPeriodico(registro, permissoes) {
  if (!registro?.periodicSync || typeof registro.periodicSync.register !== 'function') {
    return 'sem-suporte';
  }
  try {
    if (permissoes && typeof permissoes.query === 'function') {
      const p = await permissoes.query({ name: 'periodic-background-sync' });
      if (p.state !== 'granted') return 'sem-permissao';
    }
    await registro.periodicSync.register('regras-frescor', { minInterval: 86400000 });
    return 'registrado';
  } catch { return 'erro'; }
}
