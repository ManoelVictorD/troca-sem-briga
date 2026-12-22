# Arquitetura - Troca Sem Briga

PWA estático 100% local. Sem backend, sem login, sem rede com dado do usuário. A página nunca decide pela loja nem pede senha ou CPF (trava em `tests/static.test.js`: nenhum `fetch`/XHR no app).

```
index.html          casca + trilha de passos + fontes (pt-BR)
src/main.js         fiação: formulário, salvos, export/import, SW
src/ui.js           DOM do resultado/salvos (createElement + textContent)
src/styles.css      tokens + identidade etiqueta ameixa/coral
src/lib/regras.js   núcleo puro: prazo, veredito, lista, texto pronto
src/lib/dados.js    prazos e regras com fonte/data/validade, opções
src/lib/validators.js  saneamento de entrada/URL
src/lib/store.js    conferências salvas só no localStorage
src/lib/relatorio.js   resumo em texto puro
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: resultado é regra determinística auditável (dentro do prazo, promessa, acordo, confira e vencido pela prioridade registrada em `regras.js`), nunca modelo; prazos são 7, 30 e 90 dias por construção, com a loja física sem obrigação por tamanho ou cor sempre explicada; nenhum parâmetro de URL muda regra, prazo ou veredito (só `exemplo=1` para a demonstração determinística dos gates); nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.
