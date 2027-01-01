# SLO e recuperação - Troca Sem Briga

- **Objetivo:** demonstração disponível e íntegra; orçamento de erro
  mensal de 1% das verificações de uptime.
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Ensaio de recuperação de desastre (DiRT), decisão de 2027-01-01

A204, ESP-10. PWA local publicado como página estática: 0 processos
residentes, 0 banco, conferência salva só no navegador da pessoa.
Interromper a hospedagem não apaga dado de ninguém nem interrompe
serviço de terceiro; não há componente próprio para derrubar em
ensaio de desastre. N/A por superfície inexistente, com gatilho: se
nascer conta, sincronização de conferências ou envio para a loja, o
ensaio DiRT com regras de engajamento, parada imediata e papéis de
comando entra neste SLO antes de operar. Recuperação da página segue
docs/ROLLBACK.md.
