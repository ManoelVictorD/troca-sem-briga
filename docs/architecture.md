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
src/lib/relatório.js   resumo em texto puro
src/lib/pwa.js         selo, persistência e sync periódico (ESP-07)
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: resultado é regra determinística auditável (dentro do prazo, promessa, acordo, confira e vencido pela prioridade registrada em `regras.js`), nunca modelo; prazos são 7, 30 e 90 dias por construção, com a loja física sem obrigação por tamanho ou cor sempre explicada; nenhum parâmetro de URL muda regra, prazo ou veredito (só `exemplo=1` para a demonstração determinística dos gates); nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.

## Mapa de contextos (inserido 2026-12-21)

| Contexto delimitado | Linguagem própria | Módulos |
|---|---|---|
| Conferência | canal, motivo, tipo, promessa, veredito, data limite | src/lib/regras.js, src/lib/dados.js |
| Guarda local | caso salvo, rótulo, exportação, importação | src/lib/store.js, src/lib/validators.js |
| Apresentação | vale-troca, carimbo, fita do prazo, texto pronto | src/ui.js, src/main.js, index.html |
| Casca offline | shell, cache versionado, selo, sincronização | public/sw.js, src/lib/pwa.js |

Termos que mudam de significado: "prazo" na conferência é o limite
legal calculado; na guarda local não há prazo, há data de salvamento;
"salvo" na apresentação é o caso guardado, nunca garantia de troca.
Relações: apresentação é cliente do núcleo de conferência (consome o
veredito sem recalcular regra); guarda local é conformista com o
formato de entrada validado por validators.js; casca offline tem
caminhos separados do dado da pessoa, pois nunca cacheia caso salvo.
Direção de influência: regra nova nasce em dados.js e regras.js e
desce para apresentação; a apresentação nunca altera regra.

## Topologia de times (inserido 2026-12-22)

Um mantenedor só, com responsabilidades classificadas para o limite
de código coincidir com o limite de responsabilidade: núcleo de
regras é time alinhado ao fluxo (a conferência é o fluxo); casca
offline e testes são plataforma (serviço consumível pelo fluxo, via
CI e gates); classificação jurídica das fontes é subsistema
complicado, isolado em dados.js com fonte e data por regra; auditorias
de especialistas são o habilitador, em modo de facilitação. Carga
cognitiva avaliada antes de módulo novo: módulo novo só nasce se um
contexto acima não comportar a responsabilidade, como pwa.js nasceu
para a casca offline sem poluir main.js.

## Mudança paralela (inserido 2026-12-23)

Troca incompatível de formato salvo, de opção do formulário ou de
contrato interno segue expandir, migrar, contrair: primeiro aceitar a
forma antiga e a nova ao mesmo tempo (importação e leitura tolerantes),
depois migrar chamadores e dados salvos de forma incremental, e só
remover a forma antiga após prova de uso zero nos testes e na leitura
de casos antigos. Cada fase é publicável e reversível por si: voltar
a fase anterior não perde caso salvo. A chave troca-sem-briga:casos:v1
só muda de versão com esse rito registrado aqui.

## Saga, CQRS e resiliência (catálogo ESP-02)

Saga e outbox N/A: não há escrita distribuída nem evento para outro
sistema; a única escrita é local e síncrona. CQRS N/A justificado:
sem assimetria de leitura e escrita, o mesmo modelo puro responde a
conferência e ao relatório. Timeout, retry e circuit breaker N/A sem
chamada de rede do app; a resiliência real é offline por service
worker e degradação sem JavaScript com aviso legível. Fitness
functions executáveis: trava estática sem fetch e sem innerHTML,
frescor diário das fontes e orçamento de performance no CI.
