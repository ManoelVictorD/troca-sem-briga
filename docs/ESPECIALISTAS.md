# Especialistas por disciplina - troca-sem-briga (A110/F93)

Camada adicional aos 9 auditores AUD-01 a 09 e à auditoria mecânica: nenhum substitui o outro, ambos crescem, nada diminui. Achado de especialista que vira critério geral entra também no auditor/detector correspondente na mesma passada.

**Amarração:** vereditos conferidos na passada ESP-01 a ESP-07 de 22/12/2026 sobre a árvore resultante desta passada, marcada pela tag v1.0.0 com release e SBOM (push novo invalida o veredito afetado, A78).
**Evidência local desta passada:** 112 testes verdes, coverage linhas 100 / branches 100 / funções 100 / statements 100, lint, typecheck checkJs, fuzz 4000 iterações, build, console zero, axe 0 critical/serious nos 3 viewports, regressão visual com baselines olhadas, performance dentro do budget, canário A49 plantado.
Referência (arsenal/skill da disciplina + baseline) para decisão para evidência em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Dor real dez/2026 (Procons em 18/12/2026: arrependimento em 7 dias fora da loja, defeito em 30 ou 90 dias, loja física sem obrigação por tamanho ou cor) para verificação guiada de regra, prazo e texto pronto, com lista de conferência e bloco de escalada |
| ESP-02 | Arquitetura de software | PASSA | Núcleo puro `src/lib` (regras/validadores/relatório) + UI DOM textContent + PWA; nenhum dado sai do aparelho, zero fetch |
| ESP-03 | UX/UI/design system | PASSA | Identidade etiqueta de presente ameixa/coral com tokens versionados, estados completos, relatório copiável coerente com a UI |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, sem innerHTML/fetch, console zero, coverage incluindo a UI |
| ESP-05 | Back-end/API | N/A | Sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | Regra com fonte nomeada/data/validade e workflow agendado de frescor diário que falha quando vence |
| ESP-07 | Mobile | PASSA | PWA instalável responsiva 390px, SW shell network-first versionado, toque de 44px ou mais |
| ESP-08 | Desktop | N/A | Sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | Sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages + CI com ZAP/CodeQL/Semgrep/Trivy/SBOM/uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | Contagem errada por um dia, acordo vendido como direito, promessa ignorada, recusa sem escalada, XSS em produto/salvo, importação gigante e URL forjada atacados em teste (`docs/TESTE-ADVERSARIO.md`) |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP restritiva, frame-buster, actions pinadas por SHA + actions.lock, canário A49 plantado com trava |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | Dados só no aparelho; importação/exportação locais com teto e revalidação; nunca pede senha, CPF ou cartão |
| ESP-14 | QA/testes todas camadas | PASSA | Fuzz, mutação com break, coverage ratchet, regressão visual, axe, matriz por camada (`docs/MATRIZ-TESTES.md`) |
| ESP-15 | Performance | PASSA | Budget medido (JS+CSS gzip dentro do teto de 15 KB, CLS dentro do teto de 0,1, números no gate) e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical/serious, foco visível, rótulos/legend, reduced-motion |
| ESP-17 | Código limpo/higiene | PASSA | Lint + typecheck checkJs reais, UI até 500 linhas, sem código morto do modelo (grep de resíduo limpo, só lista de proibidos) |
| ESP-18 | Documentação/DX | PASSA | README, DESIGN, arquitetura, matriz, teste adversário, auditoria de nascimento/especializada, arsenal |
| ESP-19 | Release/supply chain | PASSA | Lock com integrity, SBOM CycloneDX, actions pinadas + actions.lock, Dependabot com cooldown |
| ESP-20 | Observabilidade/incidente | PASSA | Uptime horário com issue, canário A49, plano de incidentes; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | Sem modelo/ML/IA própria: superfície inexistente; veredito determinístico auditável |

Canário A49: plantado em 22/12/2026, presente em README.md e THREAT-MODEL.md, conferido por leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta nem objeto de outro usuário, IDOR é N/A; corrida tratada na importação e no armazenamento local com revalidação; exfiltração bloqueada por CSP sem rede e provada em teste.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: privacy by design e by default: dado só no aparelho, base legal e finalidade em `PRIVACY.md`, retenção até a pessoa apagar ou exportar, zero telemetria de terceiros, sem IA própria e sem decisão automatizada sobre pessoa (o veredito orienta, quem decide é a pessoa), Shadow AI N/A sem ferramenta de IA no produto.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga com p95 e p99 além do erro em `tests/carga.k6.js`. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com exceção declarada só para o runtime externo do k6, que não é dependência npm.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTAÇÃO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; regras determinísticas com fonte, data e validade vigiadas por frescor. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.

## Revalidação ESP-15 a ESP-21 (22/12/2026, passada das 16:30)

Conferência ao vivo sobre o HEAD d4749f3a10 (árvore remota, workflows e
check-runs verdes), frente E do lote de 22/12. Correção aplicada nesta
passada onde faltava, um commit por repo. Veredito sem prova não conta:
cada linha cita o arquivo ou job conferido.

- ESP-15 Performance: PASSA. `scripts/performance-budget.mjs` e job Gate visual (console + axe + visual + performance) verde no HEAD.
- ESP-16 Acessibilidade: PASSA. axe no job Gate visual, `scripts/axe-check.mjs` e `scripts/teclado-check.mjs`.
- ESP-17 Código limpo e higiene: PASSA. job lint + testes + build verde, lint e typecheck checkJs.
- ESP-18 Documentação e DX: PASSA. README com exemplo executável em
  bloco de código, SECURITY.md, CHANGELOG.md e CONTRIBUTING.md na raiz
  e `llms.txt` criado nesta passada na raiz do repositório, com links
  para as páginas em Markdown (baseline A159).
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM SPDX (anchore/sbom-action) e attestations write, job SBOM (CycloneDX) verde; drill de rollback N/A itemizado sem serviço operado.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` e security.txt publicado.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo, ML ou IA própria, veredito determinístico auditável.

- ESP-20 Observabilidade e incidente, 2026-12-23: PASSA, runbook refeito sobre as regras de 7, 30 e 90 dias e o uso offline no balcão; substitui a versão quase idêntica à de outros repositórios.

## Passada ESP-01 a ESP-07 (24/12/2026, 06:15)

Matriz conferida contra o catálogo vigente, incluídas as práticas
inseridas de 19 a 23/12/2026, sobre a árvore resultante desta passada
(push novo invalida o veredito afetado). Aplicado significa código ou
documento genuíno deste produto no repo; N/A só por superfície
inexistente justificada.

| ID | Veredito | Aplicado e verificado nesta passada |
|---|---|---|
| ESP-01 Produto | PASSA | OST viva, Kano nas cinco classes em tabela com hipótese sem amostra (12 candidatas), CD3 com custo de atraso, duração e razão em ordem de grandeza declarada, pré-mortem com 5 causas, mitigação, sinal e dono, tudo em docs/PRODUTO.md |
| ESP-02 Arquitetura | PASSA | Mapa de contextos com linguagem e relações, topologia de times por módulo com carga cognitiva e mudança paralela expandir-migrar-contrair em docs/architecture.md; saga, outbox e CQRS N/A justificados sem escrita distribuída nem assimetria |
| ESP-03 UX/UI | PASSA | Jornada com hipótese marcada, blueprint de serviço com linhas de interação e visibilidade, percurso cognitivo passo a passo, divulgação progressiva em dois níveis com inventário e protocolo de card sorting e tree testing sem amostra inventada, em docs/DESIGN.md |
| ESP-04 Front-end | PASSA | Camadas de cascata com ordem declarada uma vez e regra em camada nomeada, popover nativo de ajuda no passo 3, animação dirigida pela rolagem com @supports e movimento reduzido, View Transitions com detecção; bfcache elegível sem ouvinte de unload; Speculation Rules N/A sem navegação entre documentos, só âncoras na mesma página |
| ESP-05 Back-end/API | N/A | Sem servidor, API ou banco: superfície inexistente. Problem Details, 202 Accepted, oasdiff, ETag com If-Match e JSON Merge Patch são práticas de API HTTP e não têm onde existir aqui; o aplicável local, validação na borda e contrato interno, está em ESP-02 e ESP-06 |
| ESP-06 Dados/BI | PASSA | Contrato de dados executável por teste de frescor, camada semântica com definição única das métricas locais e modelo lógico dimensional com variação lenta tipo 2 nas regras e fato sem fato na cobertura canal por motivo por tipo, em docs/DICIONARIO-DE-DADOS.md; warehouse físico N/A sem coleta nem BI |
| ESP-07 Mobile/PWA | PASSA | Selo Badging com contagem real de salvos e detecção, persistência pedida ao salvar com aviso se negada, sincronização periódica com permissão consultada e piso de 24 horas, shortcuts e screenshots ativos; share_target N/A pelo vetor de forja e fila Background Sync N/A sem escrita para servidor, em docs/MOBILE.md e src/lib/pwa.js com teste |
- Correção da varredura semanal de 28/12/2026 (frente B): captura real da interface embutida no README com texto alternativo descritivo, conferidos os caminhos das imagens; detector de sinais de padrão de IA rerodado onde aplicável, design e conteúdo aprovado preservados.

## Passada ESP-08 a ESP-14 de 2027-01-01 (A204)

Em 2027-01-01, sobre a base 4df3d3789ebe, as sete práticas da A204 foram aplicadas à verificação guiada de troca e devolução de presente, com prazo de 7, 30 ou 90 dias conforme o caso. Veredito por disciplina, com a evidência ao lado.

| Disciplina | Veredito | Evidência |
| --- | --- | --- |
| ESP-08 desktop | N/A | sem app desktop; busca de webview só acha script de lint e de links |
| ESP-09 IoT | N/A | nenhum dispositivo nem firmware; conferência roda no navegador |
| ESP-10 cloud e SRE | N/A | PWA local estático, 0 processos residentes, decisão em docs/SLO.md |
| ESP-11 ofensiva | N/A | página nunca pede senha nem cria conta; nada para bloquear |
| ESP-12 defensiva e AppSec | PASSA | docs/REVISAO-DESENHO-SEGURANCA.md, PW.2 sobre listas fechadas e texto livre com teto |
| ESP-13 privacidade e LGPD | N/A | respostas só no localStorage, fronteira em PRIVACY.md |
| ESP-14 QA | PASSA | teste de ramificações de prazoAplicavel, sete caminhos incluindo dias nulos |

Decisão exercitada no ESP-14: prazoAplicavel em src/lib/regras.js, que escolhe entre arrependimento, promessa, indefinido, acordo e defeito. Cobertura de ramificações mede alcance do teste, nunca prova de correção nem de requisito presente; ramificação não exercitada desta decisão: nenhuma conhecida após a passada.
