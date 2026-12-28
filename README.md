# Troca Sem Briga

**Presente de Natal vira briga porque ninguém sabe se o prazo é 7, 30 ou 90 dias, nem quando a loja pode recusar.** Os Procons alertaram em 18/12/2026 para as regras de troca: na compra pela internet o arrependimento é de 7 dias contados do recebimento, defeito tem 30 dias em produto não durável e 90 em durável, e a loja física não é obrigada a trocar tamanho ou cor (Procon de Passo Fundo, 18/12/2026; Procon Sorriso, dezembro/2026). O Troca Sem Briga é a verificação guiada do seu caso: qual regra vale, até quando, o que levar e o texto pronto para pedir a troca, tudo no seu aparelho e sem pedir senha.

Site: https://manoelvictord.github.io/troca-sem-briga/

![Tela de resultado do Troca Sem Briga no computador: veredito dentro do prazo para pedir a troca ou a devolução, fita do prazo de 7 dias do recebimento até o limite e a explicação regra por regra com fonte e data](public/screenshots/resultado-desktop.png)

![A mesma tela de resultado do Troca Sem Briga no celular, com o veredito, a fita do prazo e as regras citadas em coluna única](public/screenshots/resultado-mobile.png)

## O que ele faz

- **Conferência guiada 100% local e offline:** onde comprou (internet, fora da loja ou loja física), motivo (tamanho, cor ou gosto, ou defeito), tipo do produto (durável ou não durável), data do recebimento, nota ou cupom, embalagem, promessa de troca da loja e situação com a loja.
- **Veredito regra por regra:** "DENTRO DO PRAZO: PEÇA A TROCA OU A DEVOLUÇÃO", "A LOJA PROMETEU TROCA: COBRE A PROMESSA", "LOJA FÍSICA NÃO É OBRIGADA: NEGOCIE O ACORDO", "CONFIRA O CUPOM E O TIPO DO PRODUTO" ou "PRAZO DA REGRA GERAL JÁ PASSOU: VEJA OS OUTROS CAMINHOS", cada sinal com fonte e data.
- **Prazo calculado com data limite:** 7 dias corridos de arrependimento fora da loja, 30 dias de defeito em produto não durável, 90 dias em durável, com a fita do prazo do recebimento até o limite.
- **Lista de conferência:** nota ou cupom, embalagem, etiqueta, acessórios, documento, fotos do defeito e protocolo do atendimento.
- **Texto pronto para pedir a troca:** mensagem educada com produto, data, regra citada e pedido de protocolo, pronta para copiar e colar.
- **Se a loja recusou:** bloco de escalada com recusa por escrito, Procon da cidade e consumidor.gov.br, sem entregar o produto sem recibo.
- **Histórico local, resumo copiável e impressão:** conferências salvas só no aparelho, com exportação e importação em JSON.
- **Nunca pede senha, CPF ou cartão, nunca coleta dados e nunca decide pela loja:** quem confirma o caso é a loja e, na recusa, o Procon. Não é site de loja, Procon ou governo.

Diferente de uma notícia com os prazos copiados, aqui a conta é do seu caso: canal, motivo e data mudam a regra, e cada regra vem citada com fonte e data.

## Fontes e datas

- **Arrependimento em 7 dias:** Procon de Passo Fundo, 18/12/2026, e Código de Defesa do Consumidor, Lei 8.078/1990, art. 49 (compra fora do estabelecimento).
- **Defeito em 30 ou 90 dias:** Procon Sorriso, dezembro/2026, e Código de Defesa do Consumidor, arts. 18 e 26 (30 dias não durável, 90 dias durável, defeito oculto da descoberta).
- **Loja física e tamanho ou cor:** Procon de Passo Fundo, 18/12/2026 (sem obrigação de trocar produto sem defeito).
- **Promessa obriga:** Código de Defesa do Consumidor, art. 30 (cupom, etiqueta ou anúncio integra o contrato).
- **Conserto em até 30 dias:** Código de Defesa do Consumidor, art. 18 (sem conserto, o consumidor escolhe troca, devolução ou abatimento; produto essencial pode exigir solução imediata).
- **Recusa:** orientação dos Procons, dezembro/2026 (Procon da cidade e consumidor.gov.br, com protocolo e provas guardadas).

Cada regra vive em `src/lib/dados.js` com fonte, data e validade (frescor até 22/03/2027): vencida a validade, o teste de frescor e o workflow diário falham até as fontes serem reconferidas.

## Rodar localmente

Requer Node ≥ 24.24.0.

```bash
npm ci
npm run dev        # desenvolvimento (Vite)
npm test           # testes (Vitest)
npm run build      # build de produção em dist/
npm run gate-visual # console zero + axe + regressão visual + performance (precisa do build servido)
```

## Segurança

CSP restritiva via meta, zero `innerHTML` (DOM só com `createElement` + `textContent`), nenhum `fetch` no app (nenhum dado sai do aparelho), service worker que só cacheia o shell público, CI com Gitleaks, TruffleHog, CodeQL, Semgrep, Trivy, ZAP, Scorecard e actions fixadas por SHA. Vulnerabilidades: ver [SECURITY.md](SECURITY.md). Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md); matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

### Canário (baseline A49)

- **Canary token (A49) plantado em 22/12/2026:** https://xmqlg34yi8b3dpeag1mg1nbq0.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT - ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
