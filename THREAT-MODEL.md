# Modelo de ameaças - Troca Sem Briga

PWA estático 100% local (Vite + JS puro), sem backend, sem login, sem pagamento e sem coleta de dados. A superfície é: o código servido pelo GitHub Pages, a entrada da pessoa (formulário, arquivo importado, armazenamento local) e a **confiança**: o resultado orienta uma decisão com prazo real (pedir a troca dentro de 7, 30 ou 90 dias), muitas vezes com a loja recusando no balcão.

## 1. Ativos

- A correção do resultado (não dizer que tem direito quem não tem, nem esconder o direito de quem tem, nem errar a data limite).
- A integridade do código e das regras/fonte servidos no Pages.
- Os dados locais da pessoa (conferências salvas): nunca saem do aparelho.
- Os dados pessoais da pessoa: o app nunca pede senha, CPF ou cartão e ensina que loja séria não cobra taxa para cumprir troca ou devolução devida.

## 2. Ameaças e mitigações

### 2.1 Resultado errado fazendo perder o prazo (a ameaça central)
Dentro do prazo nunca coexiste com prazo vencido; acordo e promessa só aparecem na loja física sem defeito; recusa com direito claro sempre gera o bloco de escalada (invariantes provadas em teste e fuzz de 4000 iterações). Os prazos são 7 dias de arrependimento fora da loja, 30 dias de defeito em produto não durável e 90 em durável, com a data limite calculada do recebimento e conferida nas fronteiras em teste: errar a contagem por um dia é o erro que faz perder a troca.

### 2.2 Regra vencida exibida como atual
Fonte + data em cada regra (`src/lib/dados.js`), validade declarada (22/03/2027) e frescor com teste + workflow diário (`frescor-dados.yml`) que falham quando vence. Os alertas dos Procons são do Natal de 2026: em março as fontes são reconferidas e a ferramenta é atualizada ou aposentada com aviso, nunca segue exibindo regra vencida como atual.

### 2.3 O próprio app virar isca de golpe
Aviso educativo visível (sem vínculo com loja, Procon ou governo), nenhum campo de senha/CPF/cartão, nenhum pagamento, nenhum link de "consulta" para clicar: o roteiro manda registrar no Procon da cidade e em consumidor.gov.br pelos canais oficiais. Identidade de etiqueta de presente ameixa e coral é genérica, sem logo nem marca de loja ou governo imitados; os carimbos 7, 30 e 90 são os prazos públicos declarados, sem dado escondido.

### 2.4 XSS por entrada do usuário
DOM só com `createElement` + `textContent`; zero `innerHTML` com trava de lint (`scripts/sem-innerhtml.mjs`) e teste estático. Payload em produto, loja ou rótulo salvo vira texto (teste jsdom). CSP restritiva via meta, sem `unsafe-inline`.

### 2.5 Importação maliciosa
Import JSON com teto de 200 mil caracteres antes de ler, validação de forma (`app` + lista), normalização estrita de cada caso (opções fechadas, data de calendário válida, booleanos estritos, texto saneado e truncado) e descarte silencioso do irrecuperável. Nada do arquivo é executado nem vira marcação.

### 2.6 Framing / clickjacking
Frame-buster em JS no `<head>` (Pages não permite header; `frame-ancestors` na meta geraria mensagem de console, baseline A39). CSP sem diretiva de framing, registrada aqui.

### 2.7 Service worker envenenado ou cache de dado do usuário
SW cacheia só shell público e assets versionados com hash; shell network-first (regra corrigida aparece na mesma visita); conferência salva vive só no `localStorage`, nunca no Cache Storage. Sem rota autenticada.

### 2.8 Cadeia de suprimentos
Actions fixadas por SHA + `actions.lock` (workflows + dependencies), Dependabot com cooldown de 7 dias, `npm audit` bloqueante, Trivy, CodeQL security-extended, Semgrep com SARIF, dependency-review em PR, SBOM CycloneDX, Socket Firewall no `npm ci`, overrides de transitivas vulneráveis (qs/minimatch) com lock regenerado.

### 2.9 Segredo vazado
Gitleaks no histórico completo com trava A51 (`[extend] useDefault = true`), TruffleHog `--results=verified,unknown`, secret scanning + push protection no GitHub, pre-commit com gitleaks. Nenhum segredo no repo, nem falso.

### 2.10 Site no ar diferente do código
Deploy Pages via workflow a partir do `main`; uptime horário confere 200 + bundle + CSP e abre issue se cair; ZAP DAST semanal contra o site ao vivo com portão de alerta HIGH.

### 2.11 Canário (A49)

- **Canary token (A49) plantado em 22/12/2026:** https://xmqlg34yi8b3dpeag1mg1nbq0.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no README sem acessar a URL.

## 3. Cobertura por catálogo (A57-A64)

- **A57 catálogo de ameaças:** superfície = PWA estático local sem backend, login ou pagamento. Linhas aplicáveis nas seções 2.1-2.11; linhas de servidor/API/banco = N/A por superfície inexistente. Cobertura absoluta não é declarada; gap nomeado vira correção na mesma passada.
- **A58 ASVS:** L1 aplicável a site estático sem autenticação nem dado sensível em trânsito; L2/L3 = N/A por superfície inexistente.
- **A59 LLM/agente/MCP:** N/A, sem IA, agente ou MCP; o resultado é regra determinística auditável, não modelo.
- **A60 KEV x inventário:** SBOM CycloneDX no CI + Dependabot, Trivy e `npm audit` cobrem o inventário; cruzamento diário com o feed KEV é rotina da conta.
- **A61 SLSA/proveniência:** sem release binária pública (site estático via Pages a partir do commit); SBOM como artefato do CI. Proveniência de release = N/A enquanto não houver release.
- **A62 cloud/K8s/IoT/mobile/desktop:** N/A, só web estática; PWA instalável não cria superfície nativa.
- **A63 humano:** pessoa com prazo curto e loja recusando no balcão: linguagem simples, nenhum pedido de senha/documento pelo app, contato em SECURITY.md e `security.txt`. Engenharia social contra o mantenedor no plano de incidentes.
- **A64 detecção/resposta exercitada:** `docs/INCIDENT-RESPONSE.md`; uptime horário abre issue; canário A49 plantado em 22/12/2026, com trava; correção de resultado/regra errada é o cenário exercitado número 1.

## 4. Verificação

Testes automatizados com coverage e threshold, mutação agendada com break, fuzz de 4000 iterações, gate visual completo (console zero + axe + regressão visual 3 viewports + performance) e CI completo a cada push. Matriz por camada em `docs/MATRIZ-TESTES.md`; auditoria de nascimento (AUD-01-09) em `docs/AUDITORIA-NASCIMENTO.md`.
