import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');

// Regressao AUD-04 23/12/2026: CLS acima de 0,1 em tablet e desktop.
// Causa provada: a fonte embutida trocava depois da primeira pintura
// (font-display: swap) e mudava as quebras de linha do topo, empurrando
// o conteudo principal. Alem disso, o estado inicial do resultado e dos
// salvos so existia depois do JavaScript.
describe('regressao cls-estado-inicial (AUD-04 23/12/2026)', () => {
  it('fontes embutidas pre-carregadas e sem troca tardia', () => {
    const html = ler('index.html');
    expect(html).toContain('rel="preload" href="./src/fonts/liberation-sans-regular.woff2" as="font" type="font/woff2" crossorigin');
    expect(html).toContain('rel="preload" href="./src/fonts/liberation-sans-bold.woff2" as="font" type="font/woff2" crossorigin');
    const css = ler('src/styles.css');
    expect(css).not.toContain('font-display: swap');
    expect(css.match(/font-display: optional/g)).toHaveLength(2);
  });

  it('estado inicial presente no HTML, sem depender de JavaScript', () => {
    const html = ler('index.html');
    expect(html).toContain('Nenhuma conferência ainda. Conte onde comprou');
    expect(html).toContain('Nada salvo ainda. Faça uma conferência');
    expect(html).not.toContain('Carregando a etiqueta do resultado');
  });
});
