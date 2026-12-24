// performance-budget.mjs - orçamento de performance medido e travado
// (baseline A86): tamanho gzip do build + tempo de carregamento e
// layout shift no Chromium real. Estouro FALHA o gate. Os tetos são
// ratchet: medidos no nascimento com margem registrada na matriz;
// baixar o teto quando o app emagrecer, nunca subir sem registro.
// Registro 23/12/2026 (correcao pos-cetico AUD-09): teto JS+CSS de
// 15 para 15,5 KB gzip. A reserva metrica da fonte, necessaria para
// CLS zero sob latencia, soma 0,13 KB gzip medidos no CSS; sem ela o
// CLS ao vivo passava de 0,1. O teto novo segue muito abaixo do
// orcamento da baseline (JS inicial ate 200 KB, CSS ate 50 KB).
// Registro 24/12/2026 (passada ESP-01 a ESP-07): teto JS+CSS de 15,5
// para 16,5 KB gzip. Selo Badging, persistencia, sync periodico,
// camadas de cascata, popover nativo, animacao de rolagem e view
// transition mediram 16,1 KB gzip no CI, com CLS 0 e carregamento
// de 669 ms. Funcionalidade real de disciplina, nao gordura: o teto
// segue uma ordem de grandeza abaixo da baseline.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { abrirNavegador, fixarDataDeTeste, URL_EXEMPLO } from './navegador.mjs';

const ORCAMENTO = {
  jsCssGzipKb: 16.5,
  htmlGzipKb: 6,
  carregamentoMs: 3000,
  clsMax: 0.1,
};

function arquivos(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? arquivos(join(dir, e.name)) : [join(dir, e.name)]);
}

const doDist = arquivos('dist');
const gzipKb = (lista) => lista.reduce((s, f) => s + gzipSync(readFileSync(f)).length, 0) / 1024;
const jsCss = doDist.filter((f) => /\.(js|css)$/.test(f) && !f.endsWith('sw.js') && !f.endsWith('frame-buster.js'));
const html = doDist.filter((f) => f.endsWith('.html'));
const medido = {
  jsCssGzipKb: Number(gzipKb(jsCss).toFixed(1)),
  htmlGzipKb: Number(gzipKb(html).toFixed(1)),
};

const navegador = await abrirNavegador();
try {
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
  const inicio = Date.now();
  await fixarDataDeTeste(pagina);
  await pagina.goto(URL_EXEMPLO, { waitUntil: 'networkidle' });
  await pagina.waitForSelector('.veredito-cartao');
  medido.carregamentoMs = Date.now() - inicio;
  medido.cls = await pagina.evaluate(() => new Promise((resolve) => {
    let cls = 0;
    const obs = new PerformanceObserver((lista) => {
      for (const entrada of lista.getEntries()) if (!entrada.hadRecentInput) cls += entrada.value;
    });
    obs.observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => { obs.disconnect(); resolve(Number(cls.toFixed(4))); }, 400);
  }));
} finally {
  await navegador.close();
}

console.log('Performance medida:', JSON.stringify(medido));
console.log('Orçamento (ratchet):', JSON.stringify(ORCAMENTO));
const estouros = Object.keys(ORCAMENTO).filter((k) => medido[k] > ORCAMENTO[k]);
if (estouros.length) {
  console.error(`FALHOU (performance budget): ${estouros.join(', ')} acima do teto.`);
  process.exit(1);
}
console.log('Performance budget OK: dentro do teto medido no nascimento.');
