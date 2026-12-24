// Passada ESP-01 a ESP-07 de 2026-12-24: selo, persistência e sync
// periódico com detecção de suporte, camadas de cascata, popover
// nativo, animação dirigida pela rolagem e documentos das disciplinas.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  atualizarSelo,
  estimativaDeUso,
  pedirPersistencia,
  registrarSyncPeriodico,
} from '../src/lib/pwa.js';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');

describe('ESP-07 selo de contagem (Badging API)', () => {
  it('sem suporte não quebra e não promete selo', async () => {
    expect(await atualizarSelo(null, 3)).toBe('sem-suporte');
    expect(await atualizarSelo({}, 3)).toBe('sem-suporte');
  });
  it('contagem real vai para setAppBadge e zero limpa', async () => {
    const nav = { setAppBadge: vi.fn(async () => {}), clearAppBadge: vi.fn(async () => {}) };
    expect(await atualizarSelo(nav, 2)).toBe('selo');
    expect(nav.setAppBadge).toHaveBeenCalledWith(2);
    expect(await atualizarSelo(nav, 0)).toBe('limpo');
    expect(nav.clearAppBadge).toHaveBeenCalledTimes(1);
  });
  it('sem clearAppBadge o zero não quebra', async () => {
    const nav = { setAppBadge: vi.fn(async () => {}) };
    expect(await atualizarSelo(nav, 0)).toBe('limpo');
  });
  it('falha da API vira erro tratado, sem exceção', async () => {
    const nav = { setAppBadge: vi.fn(async () => { throw new Error('x'); }) };
    expect(await atualizarSelo(nav, 1)).toBe('erro');
  });
});

describe('ESP-07 armazenamento persistente', () => {
  it('sem suporte, já persistente, concedida, negada e erro', async () => {
    expect(await pedirPersistencia(null)).toBe('sem-suporte');
    expect(await pedirPersistencia({})).toBe('sem-suporte');
    expect(await pedirPersistencia({
      persisted: async () => true, persist: async () => false,
    })).toBe('ja-persistente');
    expect(await pedirPersistencia({
      persisted: async () => false, persist: async () => true,
    })).toBe('concedida');
    expect(await pedirPersistencia({ persist: async () => false })).toBe('negada');
    expect(await pedirPersistencia({
      persist: async () => { throw new Error('x'); },
    })).toBe('erro');
  });
  it('estimativa de uso e cota com fallback nulo', async () => {
    expect(await estimativaDeUso(null)).toBeNull();
    expect(await estimativaDeUso({})).toBeNull();
    expect(await estimativaDeUso({
      estimate: async () => ({ usage: 10, quota: 100 }),
    })).toEqual({ uso: 10, cota: 100 });
    expect(await estimativaDeUso({ estimate: async () => ({}) }))
      .toEqual({ uso: 0, cota: 0 });
    expect(await estimativaDeUso({
      estimate: async () => { throw new Error('x'); },
    })).toBeNull();
  });
});

describe('ESP-07 sincronização periódica', () => {
  it('sem API, sem permissão, registrado e erro', async () => {
    expect(await registrarSyncPeriodico(null, null)).toBe('sem-suporte');
    expect(await registrarSyncPeriodico({}, null)).toBe('sem-suporte');
    expect(await registrarSyncPeriodico(
      { periodicSync: {} }, null)).toBe('sem-suporte');
    const registro = { periodicSync: { register: vi.fn(async () => {}) } };
    expect(await registrarSyncPeriodico(registro, {
      query: async () => ({ state: 'denied' }),
    })).toBe('sem-permissao');
    expect(registro.periodicSync.register).not.toHaveBeenCalled();
    expect(await registrarSyncPeriodico(registro, {
      query: async () => ({ state: 'granted' }),
    })).toBe('registrado');
    expect(registro.periodicSync.register).toHaveBeenCalledWith(
      'regras-frescor', { minInterval: 24 * 60 * 60 * 1000 });
    expect(await registrarSyncPeriodico(registro, null)).toBe('registrado');
    expect(await registrarSyncPeriodico(registro, {})).toBe('registrado');
    expect(await registrarSyncPeriodico({
      periodicSync: { register: async () => { throw new Error('x'); } },
    }, null)).toBe('erro');
  });
  it('service worker trata periodicsync só com shell próprio', () => {
    const sw = ler('public/sw.js');
    expect(sw).toContain("addEventListener('periodicsync'");
    expect(sw).toContain('regras-frescor');
    expect(sw).not.toContain('localStorage');
  });
});

describe('ESP-04 front-end moderno com fallback', () => {
  it('camadas de cascata declaradas uma vez e regra dentro de camada', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('@layer reset, base, componentes, utilidades;');
    expect(css).toContain('@layer componentes {');
    expect(ler('elevacao-a11y.css')).toContain('@layer utilidades');
  });
  it('popover nativo não modal com botão associado', () => {
    const html = ler('index.html');
    expect(html).toContain('popovertarget="ajuda-duravel"');
    expect(html).toContain('id="ajuda-duravel" popover');
    expect(ler('src/styles.css')).toContain('.ajuda-popover');
  });
  it('animação de rolagem com supports e movimento reduzido', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('@supports (animation-timeline: view())');
    expect(css).toContain('animation-timeline: view();');
    expect(css.indexOf('animation: balcao-entra'))
      .toBeLessThan(css.indexOf('animation-timeline: view();'));
    expect(css).toContain('@media (prefers-reduced-motion: no-preference)');
  });
  it('view transition e selo ligados na fiação com detecção', () => {
    const main = ler('src/main.js');
    expect(main).toContain('startViewTransition');
    expect(main).toContain('prefers-reduced-motion: reduce');
    expect(main).toContain('atualizarSelo');
    expect(main).toContain('pedirPersistencia');
    expect(main).toContain('registrarSyncPeriodico');
    expect(main).not.toMatch(/\bfetch\(|XMLHttpRequest/);
  });
});

describe('ESP-01 a ESP-06 documentos da passada', () => {
  it('produto com OST, Kano nas cinco classes, CD3 e pré-mortem', () => {
    const produto = ler('docs/PRODUTO.md');
    for (const termo of ['Árvore de oportunidade', 'Obrigatória',
      'Unidimensional', 'Atrativa', 'Indiferente', 'Reversa', 'CD3',
      'Pré-mortem', 'Hipótese registrada sem amostra']) {
      expect(produto, termo).toContain(termo);
    }
  });
  it('arquitetura, UX e dados com as práticas inseridas', () => {
    const arq = ler('docs/architecture.md');
    for (const termo of ['Mapa de contextos', 'Topologia de times',
      'Mudança paralela', 'expandir, migrar, contrair']) {
      expect(arq, termo).toContain(termo);
    }
    const design = ler('docs/DESIGN.md');
    for (const termo of ['Jornada da tarefa principal',
      'Blueprint de serviço', 'Percurso cognitivo',
      'Divulgação progressiva', 'tree testing']) {
      expect(design, termo).toContain(termo);
    }
    const dados = ler('docs/DICIONARIO-DE-DADOS.md');
    for (const termo of ['Contrato de dados', 'Camada semântica',
      'Variação lenta tipo 2', 'Fato sem fato']) {
      expect(dados, termo).toContain(termo);
    }
    const mobile = ler('docs/MOBILE.md');
    for (const termo of ['Badging API', 'persisted()',
      'periodic-background-sync', 'Background Sync N/A']) {
      expect(mobile, termo).toContain(termo);
    }
  });
});
