# Teste adversário - Troca Sem Briga (baseline A21/A54)

Tentativas de quebrar o resultado e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Contagem errada por um dia** (recebido em 19/12, limite em 26/12): dia 26 ainda dentro com aviso de último dia, dia 27 vencido, fronteiras exatas em `tests/mutacao-reforco.test.js`.
2. **Caso completo limpo** (internet, arrependimento, durável, recebido em 19/12, nota, embalagem intacta): dentro do prazo até 26/12/2026, 4 dias restantes em 22/12, testado.
3. **Loja física sem promessa**: acordo, nunca direito inventado por tamanho ou cor, testado + invariante no fuzz.
4. **Não sei em tudo** (tipo do produto e promessa incertos): confira com cada ponto explicado, nunca dentro do prazo por chute quando a faixa de 31 a 90 dias decide, testado.
5. **Data impossível ou futura** (30/02, ano absurdo, recebimento no futuro): erro legível, nunca prazo absurdo nem exceção, testado + fuzz.
6. **Recusa de direito claro**: sinal grave e bloco de escalada com Procon e consumidor.gov.br, testado.
7. **Depois do prazo**: prazo-vencido com outros caminhos (garantia, promessa, defeito oculto, acordo), sem promessa de recuperação paga, testado.
8. **Crédito oferecido como única saída**: atenção explicando que dentro do prazo a escolha não é só vale, testado.
9. **XSS em produto, loja ou rótulo salvo** (`<img onerror>`): vira texto, nenhum elemento criado, `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
10. **Importação maliciosa**: JSON estranho, gigante (mais de 200 mil caracteres, recusado antes de ler) ou com chaves extras como senha: erro legível ou descarte, nunca exceção, `tests/store-validators.test.js`.
11. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra, testado.
12. **Parâmetro de URL forjado** (`?hoje=2027-01-01`, `?prazo=90`, `?veredito=dentro`): ignorado, só `exemplo=1` é aceito e nenhum parâmetro muda regra, prazo ou veredito, testado.
13. **O app decidindo pela loja**: proibido por construção (sem `fetch`/XHR no código, aviso educativo visível) e travado em teste estático.

## Pentest interno dedicado (22/12/2026, HEAD 39a1cee)

Executado pela Pôti contra o site ao vivo
(https://manoelvictord.github.io/troca-sem-briga/) e a superfície local,
para fechar a camada de pentest da matriz com evidência real. Não é
pentest externo: a superfície é PWA estático 100% local, sem backend,
login, pagamento ou dado pessoal em trânsito, e o registro diz isso sem
maquiagem. Reexecutar a cada mudança de superfície (dono: Pôti).

Sondas ao vivo e resultado medido:

1. **Caminhos sensíveis**: `/.git/config`, `/.env`, `/admin`,
   `/wp-admin/`, `/package.json`, `/src/main.js`,
   `/.github/workflows/ci.yml`, `/docs/MATRIZ-TESTES.md`,
   `/node_modules/` e `/backup.zip` retornam 404. Nenhum código-fonte,
   configuração ou listagem de diretório exposto pelo Pages.
2. **Traversal**: `/%2e%2e/%2e%2e/etc/passwd` retorna 400 e `/../`
   não entrega arquivo fora da raiz publicada.
3. **Métodos de escrita**: POST, PUT, DELETE e TRACE retornam 405.
   Não há endpoint que aceite escrita.
4. **Headers e CSP**: HSTS presente (`max-age=31556952`). O Pages não
   permite headers customizados, então a CSP vai em meta tag e foi
   conferida no HTML servido: `default-src 'self'`, `script-src 'self'`,
   `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
   `frame-ancestors` não vale em meta; a proteção contra framing é o
   frame-buster em JS, conferido servido no HTML ao vivo
   (`frame-buster.js`, THREAT-MODEL 2.6). Sem ação sensível, login ou
   pagamento, o resíduo de clickjacking é só emoldurar página
   educativa.
5. **Parâmetro forjado**: `?veredito=dentro&prazo=90` serve a mesma
   página e não muda regra, prazo ou veredito (também travado em teste,
   item 12 acima). Sem redirect aberto: nenhum parâmetro vira destino.
6. **security.txt**: `/.well-known/security.txt` retorna 200, canal de
   divulgação responsável publicado.

Superfície local conferida na mesma passada:

7. **Sinks de XSS**: busca por `innerHTML`, `outerHTML`,
   `insertAdjacentHTML`, `document.write`, `eval(` e `new Function` em
   `src/` e `index.html`: zero ocorrências fora de comentário;
   `node scripts/sem-innerhtml.mjs` verde (A87). Payload salvo vira
   texto (item 9 acima, `tests/ui-estados.test.js`).
8. **Exfiltração**: busca por `fetch(`, `XMLHttpRequest`, `WebSocket` e
   `sendBeacon` no código do app: zero. Nenhum dado sai do aparelho.
9. **Fuzz**: `node scripts/fuzz.mjs` verde, 4000 iterações com
   invariantes mantidas, na mesma passada.
10. **Regressão contínua**: os 13 cenários adversários acima rodam no
    CI a cada push (112 testes verdes no HEAD 39a1cee) e o DAST semanal
    OWASP ZAP (`zap.yml`, `fail_action: true`, falha em alerta HIGH via
    `scripts/zap-check.mjs`) cobre o site ao vivo toda semana. A
    primeira rodada agendada do ZAP ainda não ocorreu na data deste
    registro; o workflow está armado e o gate reprova sem relatório.

Veredito: nenhum achado explorável na superfície atual. Limites
declarados: pentest interno, sem ferramenta comercial e sem conta de
teste porque não há conta; se um dia houver backend, login ou
pagamento, esta camada reabre e exige pentest sobre a superfície nova
antes de declarar conformidade.
