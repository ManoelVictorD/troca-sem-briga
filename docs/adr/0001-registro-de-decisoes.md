# ADR 0001 - Registro de decisões de arquitetura

Status: aceito (2026-12-22, nascimento).

## Contexto
Verificação guiada e 100% local da troca de presente: canal, motivo, tipo do produto e data do recebimento viram veredito regra por regra, data limite, lista de conferência e texto pronto, sem pedir senha. PWA offline, tudo local, ferramenta educativa. Evolui com auditorias recorrentes de especialistas (ESP-01 a 21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de dado, controle de segurança, superfície pública) ganha um ADR numerado nesta pasta, com contexto, decisão, alternativas e consequência. Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco) depende do núcleo, nunca o contrário (fitness conferida nos testes). Nenhum dado sai do aparelho: zero fetch no app, travado em teste. Os prazos são 7, 30 e 90 dias por construção, com a recusa legítima da loja física sempre explicada.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
