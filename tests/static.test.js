import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');
const arquivosApp = () => ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    for (const arquivo of arquivosApp()) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: etiqueta ameixa/coral, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--papel: #fff7f0');
    expect(css).toContain('--tinta: #2e1538');
    expect(css).toContain('--ameixa: #3d1d4e');
    expect(css).toContain('--coral: #b23a2e');
    expect(css).toContain('--menta: #14634a');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
    expect(css).toContain('.etiqueta');
    expect(css).toContain('.carimbo-7');
    expect(css).toContain('.fita-prazo');
    expect(css).not.toContain('.calendario-dias');
    expect(css).not.toContain('.ticket-prazo');
  });

  it('arquivos de UI dentro do limite de linhas (A88: até 800, ideal até 500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['abono-sem-perder', 'Abono Sem Perder', 'PIS/Pasep', 'folha de calendário', 'calendario-dias', 'ticket-prazo', 'barra-meses', 'tarefa-sem-pix', 'encomenda-sem-taxa'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js', 'src/styles.css', ...arquivosApp()]) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });

  it('sem travessão em nenhum material do app', () => {
    for (const arquivo of ['index.html', 'README.md', 'THREAT-MODEL.md', ...arquivosApp()]) {
      expect(ler(arquivo), arquivo).not.toContain('\u2014');
    }
  });

  it('a página nunca pede senha ou CPF e declara que não é oficial', () => {
    const html = ler('index.html');
    expect(html).toContain('nunca pede senha, CPF ou cartão');
    expect(html).toContain('sem vínculo com loja, Procon ou governo');
    expect(html).not.toMatch(/type="password"/);
  });

  it('canário A49 presente no README e no THREAT-MODEL (sem acessar)', () => {
    const padrao = /(?:^|\s)https:\/\/[a-z0-9]+\.canarytokens\.com\/(?:\s|$)/m;
    expect(ler('README.md')).toMatch(padrao);
    expect(ler('THREAT-MODEL.md')).toMatch(padrao);
  });
});

describe('regressão: nascimento 22/12/2026', () => {
  it('service worker: isShell exato (sem endsWith vazio), shell network-first, cache próprio', () => {
    const sw = ler('public/sw.js');
    expect(sw).not.toContain("endsWith(p.replace('./', ''))");
    expect(sw).toContain("rel === p.replace('./', '')");
    expect(sw).toContain('troca-sem-briga-v1');
    expect(sw).toContain('./observabilidade-ui.js');
    expect(sw).toContain('network-first');
  });

  it('frescor com workflow agendado real (não só no push)', () => {
    const wf = ler('.github/workflows/frescor-dados.yml');
    expect(wf).toContain('schedule:');
    expect(wf).toContain('cron:');
    expect(wf).toContain('npm run check:frescor');
    expect(ler('package.json')).toContain('"check:frescor"');
    expect(ler('.github/workflows/actions.lock')).toContain('frescor-dados.yml');
  });

  it('nenhum parâmetro de URL muda regra, prazo ou veredito', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/get\('hoje'\)|get\('prazo'\)|get\('veredito'\)/);
    }
  });

  it('o app nunca acessa a rede com dado do usuário (sem fetch/XHR)', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
  });

  it('actions.lock tem workflows e dependencies, gitleaks com extend', () => {
    const lock = ler('.github/workflows/actions.lock');
    expect(lock).toContain('workflows:');
    expect(lock).toContain('dependencies:');
    const gitleaks = ler('.gitleaks.toml');
    expect(gitleaks).toContain('[extend]');
    expect(gitleaks).toContain('useDefault = true');
  });
});

describe('regressão AUD-01 22/12/2026: etiqueta pendurada, sem esqueleto genérico', () => {
  it('topo desenha etiqueta com cordão e carimbos 7, 30 e 90', () => {
    const html = ler('index.html');
    expect(html).toContain('class="etiqueta"');
    expect(html).toContain('etiqueta-cordao');
    expect(html.match(/class="carimbo /g)).toHaveLength(3);
    expect(html).toContain('carimbo carimbo-7');
    expect(html).toContain('carimbo carimbo-30');
    expect(html).toContain('carimbo carimbo-90');
    expect(html).not.toContain('folha-topo');
    expect(html).not.toContain('cabecalho-interno');
  });

  it('formulário é trilha numerada e resultado é vale-troca com fita', () => {
    const html = ler('index.html');
    expect(html).toContain('class="trilha-passos"');
    expect(html.match(/class="passo-num"/g)).toHaveLength(9);
    const css = ler('src/styles.css');
    expect(css).toContain('.vale-troca');
    expect(css).toContain('.fita-decorrido');
    expect(css).not.toContain('.grade-campos');
  });

  it('regras declaradas na página com fonte e data', () => {
    const html = ler('index.html');
    expect(html).toContain('Procons alertaram em');
    expect(html).toContain('18/12/2026');
    expect(html).toContain('loja física não é obrigada');
    expect(html).toContain('consumidor.gov.br');
  });
});
