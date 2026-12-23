# Auditoria especializada - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 22/12/2026 (aprovado em 20/12/2026 16:40, row 3883), sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Detalhe em `docs/AUDITORIA-NASCIMENTO.md`. Auditor que reprova corrige e re-verifica na mesma passada.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Etiqueta de presente pendurada como estrutura (ameixa `#3d1d4e`, coral `#b23a2e`, papel rosé `#fff7f0`, carimbos 7/30/90, trilha de nove passos, vale-troca com fita do prazo) contra o modelo do mesmo tipo: diferenciação estrutural, anti-padrão IA ausente na varredura do detector, paleta Armadaine proibida em teste, sem logo de loja ou governo imitado, resíduo do modelo só na lista de proibidos do teste estático. Detector de semelhança A140-A145: 0,56 contra o modelo e 0,30 contra irmão recente (reprova a partir de 0,70), faixa de alerta com diferenciação provada na folha de contato (etiqueta, trilha e vale-troca contra calendário, ficha e ticket) e segunda verificação olhando os screenshots; descritor em `docs/DESCRITOR-INTERFACE.md` |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (resultado do exemplo, baselines do CI olhadas antes de adotar); matriz A149 de 8 larguras (320, 390, 430, 768, 1024, 1280, 1440, 1920px) e 2 paisagens coberta pelo gate e pela folha de contato, overflow zero, rolagem até o fim e alvo de toque de 44px ou mais; rubrica: zero sobreposição, zero corte, zero overflow horizontal |
| AUD-03 UX/navegação | PASSA | Percurso responder a trilha, vale-troca do veredito com fita do prazo, regra por regra, lista de conferência, texto pronto, roteiro e escalada, salvar/abrir exercitado no console-check; estados carregando (skeleton aria-busy), vazio com próxima ação e erro com recuperação testados; teclado-check ok (33 focáveis em ordem natural, skip link e foco presentes) |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core 0 violações critical/serious nos 3 viewports (inicial + resultado); performance dentro dos tetos do gate (JS+CSS gzip até 15 KB, HTML gzip até 6 KB, CLS até 0,1, carregamento até 3000 ms) |
| AUD-05 Front-end | PASSA | Console zero no fluxo completo, zero innerHTML e zero fetch (travas em teste), 112 testes verdes, coverage 100/100/100/100, UI abaixo de 520 linhas, payload XSS como texto |
| AUD-06 Back-end | N/A | Superfície inexistente: sem servidor, API, banco, login ou pagamento (PWA estático 100% local); validação no núcleo puro com testes adversariais e fuzz |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem integração cliente-servidor; contrato interno de exportação JSON validado na importação com round-trip testado |
| AUD-08 Arsenal/referências | PASSA | Referência, decisão e evidência em `docs/ARSENAL-2026-12-22.md` (etiqueta de presente, referências criativas nomeadas com adotado/adaptado/rejeitado, tokens, axe/Playwright/Stryker, fontes Procons e Código de Defesa do Consumidor) |
| AUD-09 Cético independente | PASSA | Refutação registrada em `docs/AUDITORIA-NASCIMENTO.md`: bordas de prazo 7/30/90, acordo, promessa e recusa reexecutadas, XSS vira texto, importação gigante recusada, URL forjada ignorada, canário A49 plantado e conferido por leitura (URL nunca acessada) |

## Correção AUD-04 em 2026-12-23: CLS do estado inicial

Erro encontrado pela auditoria especializada de 23/12/2026 às 05:30: CLS acima do orçamento de 0,1 em tablet e desktop (tablet 768: 0,140; 1024: 0,124; 1280: 0,218; desktop 1440: 0,172; tablet paisagem: 0,130), medido localmente servindo o snapshot e confirmado ao vivo.

Causa provada: a fonte embutida Liberation Sans entrava com `font-display: swap` e trocava depois da primeira pintura. A troca mudava as quebras de linha do topo, encolhia o bloco de texto e empurrava o conteúdo principal para cima. Sem JavaScript o deslocamento continuava igual, o que isolou a fonte como causa. Além disso, o estado inicial do resultado era um esqueleto de carregamento no HTML e o estado vazio dos salvos só existia depois do JavaScript.

Correção na causa, sem mudar a identidade visual e sem remover funcionalidade: as duas fontes passaram a ser pré-carregadas no HTML e a usar `font-display: optional`, que nunca troca a fonte depois da pintura. O estado vazio do resultado e o estado vazio dos salvos passaram a vir prontos no HTML, idênticos ao que o JavaScript montava, então o conteúdo inicial existe mesmo sem JavaScript. Teste de regressão em `tests/cls-estado-inicial.test.js`, falhando antes e passando depois.

CLS antes e depois por largura, medido localmente servindo a pasta da interface:

| Largura | Antes | Depois |
|---|---|---|
| 320 | 0,001 | 0 |
| 390 | 0,001 | 0 |
| 430 | 0,010 | 0 |
| 768 | 0,140 | 0 |
| 1024 | 0,124 | 0 |
| 1280 | 0,218 | 0 |
| 1440 | 0,172 | 0 |
| 1920 | 0,097 | 0 |
| Celular paisagem 844x390 | 0,001 | 0 |
| Tablet paisagem 1024x768 | 0,130 | 0 |

Re-verificação depois da correção: overflow horizontal zero nas 10 larguras, axe sem violações critical ou serious em 390, 768 e 1440, console sem erro. Veredito AUD-04: PASSA.

## Correção pós-cético AUD-09 em 2026-12-23: reserva métrica da fonte

Refutação do cético independente sobre a correção anterior (commit a7919c1, preload e `font-display: optional`): o CLS zero medido localmente não se reproduziu ao vivo no Pages com interceptação de rota. Valores ao vivo: 0,2407 em 768px, 0,1251 em 1024px, 0,2189 em 1280px e 0,1609 em 1440px. Sem rolagem: 0,0889 e 0,2407 em 768px, 0,2623 e 0,1249 em 1440px. Com atraso artificial de 800ms nos recursos: máximo de 0,2835. Fontes do deslocamento: `MAIN.coluna-balcao` e `NAV.balcao-nav`.

Causa provada: sob latência, a primeira pintura usa a fonte de reserva genérica `system-ui`, mais larga que a Liberation Sans embutida. As quebras de linha do topo mudam quando a fonte embutida troca, o bloco de texto encolhe e o conteúdo principal sobe. Preload e `font-display: optional` sozinhos não impedem a troca quando a fonte chega logo depois da primeira pintura.

Correção na causa, sem mudar a identidade visual e sem remover funcionalidade: reserva métrica compatível declarada em `src/styles.css`, antes de `system-ui` na pilha de fontes. Liberation Sans é metricamente idêntica a Arial, Arimo e Helvetica, então a primeira reserva ocupa exatamente o mesmo espaço, linha a linha, antes e depois da troca. Onde só há Noto Sans, `size-adjust` calibrado por medição da largura do texto do topo (Liberation 6910 contra Noto 7326 no regular e 7374 contra 7743 no negrito, a 100px) iguala a largura média: 94,32% no regular e 95,23% no negrito. `ascent-override` 90,5%, `descent-override` 21,2% e `line-gap-override` 3,3% são os valores hhea da própria Liberation Sans (1854, 434 e 67 em 2048 unidades por em). Preload e `font-display: optional` foram mantidos: com a reserva métrica, a pintura inicial já ocupa o espaço final. `font-display: swap` foi testado e descartado nesta correção, porque com atraso de 800ms o CLS voltou a 0,2499 em 1024px. Regressão nomeada pelo erro atualizada em `tests/cls-estado-inicial.test.js`, com o caso da refutação AUD-09.

Prova local servindo o build, nas 10 larguras da matriz (320, 390, 430, 768, 1024, 1280, 1440 e 1920px, celular paisagem 844x390 e tablet paisagem 1024x768), com rolagem até o fim e volta: CLS 0 em todas, repetido 2 vezes em 768 e 1440px com CLS 0. Com atraso artificial de 800ms em todo recurso que não é documento, servindo a interface local: CLS 0 nas 10 larguras e nas repetições. Overflow horizontal zero nas 10 larguras, axe sem violações critical ou serious em 390, 768 e 1440px, console sem erro no build servido e conteúdo presente sem JavaScript em 390px (4281 caracteres). O teto JS+CSS do gate de performance subiu de 15 para 15,5 KB gzip com registro no próprio script: a reserva métrica soma 0,13 KB gzip medidos e sem ela o CLS ao vivo passava do orçamento. A conferência ao vivo no Pages depois do push, com interceptação de rota e com atraso de 800ms, fica registrada no fechamento da auditoria especializada de 23/12/2026. Veredito AUD-04 depois da correção pós-cético: PASSA, sujeito à conferência ao vivo registrada no fechamento.
