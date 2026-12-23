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

  // Refutacao AUD-09 23/12/2026: preload e optional sozinhos nao
  // bastaram ao vivo sob latencia (CLS ate 0,2835 com atraso de
  // 800ms), porque a reserva generica system-ui e mais larga que a
  // Liberation Sans e muda as quebras de linha do topo. A reserva
  // tem que ser metrica compativel, nunca system-ui direto.
  it('reserva metrica compativel antes de system-ui (refutacao AUD-09)', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('font-family: "Troca Sans Reserva Arial"');
    expect(css).toContain('local("Arial")');
    expect(css).toContain('local("Liberation Sans")');
    expect(css).toContain('local("Arimo")');
    expect(css).toContain('font-family: "Troca Sans Reserva Noto"');
    expect(css).toContain('size-adjust: 94.32%');
    expect(css).toContain('size-adjust: 95.23%');
    expect(css.match(/ascent-override: 90.49%/g).length).toBeGreaterThanOrEqual(7);
    expect(css.match(/descent-override: 21.19%/g).length).toBeGreaterThanOrEqual(7);
    expect(css.match(/line-gap-override: 3.27%/g).length).toBeGreaterThanOrEqual(7);
    expect(css).not.toContain('"Liberation Sans", system-ui');
    expect(css).toContain('"Liberation Sans", "Troca Sans Reserva Arial", "Troca Sans Reserva Noto", "Troca Sans Reserva Helvetica", system-ui, sans-serif');
  });

  it('estado inicial presente no HTML, sem depender de JavaScript', () => {
    const html = ler('index.html');
    expect(html).toContain('Nenhuma conferência ainda. Conte onde comprou');
    expect(html).toContain('Nada salvo ainda. Faça uma conferência');
    expect(html).not.toContain('Carregando a etiqueta do resultado');
  });
});
