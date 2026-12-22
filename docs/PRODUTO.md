# Produto - Troca Sem Briga

Verificação guiada e 100% local da troca de presente: canal de compra, motivo, tipo do produto, data do recebimento, nota ou cupom, embalagem, promessa da loja e situação viram veredito regra por regra, data limite calculada, lista de conferência, texto pronto para pedir a troca e roteiro de escalada. PWA offline, tudo local, sem pedir senha, ferramenta educativa.

## Persona

Quem ganhou ou comprou presente de Natal e precisa trocar sem saber se o prazo é 7, 30 ou 90 dias nem quando a loja pode recusar, e a loja pequena que quer resolver sem reclamação no Procon. Sem persona inventada além do uso documentado.

## Métrica de sucesso

A tarefa principal conclui sem erro e sem vazamento: suíte verde, console limpo, demonstração abrindo e fluxo principal executável de ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite

- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo sem necessidade declarada (ver PRIVACY.md).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando o presente não serve ou veio com defeito, quero saber qual regra vale para o meu caso, até quando e o que levar, para pedir a troca sem briga e sem perder o prazo.

Métrica North Star: Conferências concluídas com veredito, prazo e texto pronto lidos até o fim, medido localmente sem telemetria de terceiros.

Métrica de guarda: Nenhum resultado promete troca que a regra não cobre (loja física, tamanho ou cor, sem promessa) e nenhum dado sai do aparelho.
