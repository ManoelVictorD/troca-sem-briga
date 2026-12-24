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
src/lib/pwa.js         selo, persistencia e sync periodico (ESP-07)
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: resultado é regra determinística auditável (dentro do prazo, promessa, acordo, confira e vencido pela prioridade registrada em `regras.js`), nunca modelo; prazos são 7, 30 e 90 dias por construção, com a loja física sem obrigação por tamanho ou cor sempre explicada; nenhum parâmetro de URL muda regra, prazo ou veredito (só `exemplo=1` para a demonstração determinística dos gates); nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.

## Mapa de contextos (inserido 2026-12-21)

| Contexto delimitado | Linguagem propria | Modulos |
|---|---|---|
| Conferencia | canal, motivo, tipo, promessa, veredito, data limite | src/lib/regras.js, src/lib/dados.js |
| Guarda local | caso salvo, rotulo, exportacao, importacao | src/lib/store.js, src/lib/validators.js |
| Apresentacao | vale-troca, carimbo, fita do prazo, texto pronto | src/ui.js, src/main.js, index.html |
| Casca offline | shell, cache versionado, selo, sincronizacao | public/sw.js, src/lib/pwa.js |

Termos que mudam de significado: "prazo" na conferencia e o limite
legal calculado; na guarda local nao ha prazo, ha data de salvamento;
"salvo" na apresentacao e o caso guardado, nunca garantia de troca.
Relacoes: apresentacao e cliente do nucleo de conferencia (consome o
veredito sem recalcular regra); guarda local e conformista com o
formato de entrada validado por validators.js; casca offline tem
caminhos separados do dado da pessoa, pois nunca cacheia caso salvo.
Direcao de influencia: regra nova nasce em dados.js e regras.js e
desce para apresentacao; a apresentacao nunca altera regra.

## Topologia de times (inserido 2026-12-22)

Um mantenedor so, com responsabilidades classificadas para o limite
de codigo coincidir com o limite de responsabilidade: nucleo de
regras e time alinhado ao fluxo (a conferencia e o fluxo); casca
offline e testes sao plataforma (servico consumivel pelo fluxo, via
CI e gates); classificacao juridica das fontes e subsistema
complicado, isolado em dados.js com fonte e data por regra; auditorias
de especialistas sao o habilitador, em modo de facilitacao. Carga
cognitiva avaliada antes de modulo novo: modulo novo so nasce se um
contexto acima nao comportar a responsabilidade, como pwa.js nasceu
para a casca offline sem poluir main.js.

## Mudanca paralela (inserido 2026-12-23)

Troca incompativel de formato salvo, de opcao do formulario ou de
contrato interno segue expandir, migrar, contrair: primeiro aceitar a
forma antiga e a nova ao mesmo tempo (importacao e leitura tolerantes),
depois migrar chamadores e dados salvos de forma incremental, e so
remover a forma antiga apos prova de uso zero nos testes e na leitura
de casos antigos. Cada fase e publicavel e reversivel por si: voltar
a fase anterior nao perde caso salvo. A chave troca-sem-briga:casos:v1
so muda de versao com esse rito registrado aqui.

## Saga, CQRS e resiliencia (catalogo ESP-02)

Saga e outbox N/A: nao ha escrita distribuida nem evento para outro
sistema; a unica escrita e local e sincrona. CQRS N/A justificado:
sem assimetria de leitura e escrita, o mesmo modelo puro responde a
conferencia e ao relatorio. Timeout, retry e circuit breaker N/A sem
chamada de rede do app; a resiliencia real e offline por service
worker e degradacao sem JavaScript com aviso legivel. Fitness
functions executaveis: trava estatica sem fetch e sem innerHTML,
frescor diario das fontes e orcamento de performance no CI.
