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

## Árvore de oportunidade e solução (OST, inserido 2026-12-20)

Resultado mensurável: a pessoa sai da página sabendo qual regra vale
para o caso dela, até quando pode pedir e com o texto pronto, sem
enviar dado nenhum. Oportunidades observadas no uso documentado dos
Procons em dezembro de 2026: não saber se o prazo é 7, 30 ou 90 dias;
achar que a loja física é obrigada a trocar tamanho ou cor; não saber
o que levar; e desistir na primeira recusa sem saber escalar.
Soluções comparadas para a oportunidade principal (prazo certo):
(1) tabela estática de prazos, rejeitada porque não cruza canal,
motivo, tipo e promessa; (2) calculadora de data isolada, rejeitada
porque entrega a data sem a regra nem o texto; (3) conferência guiada
regra por regra com fonte, data limite, lista e texto pronto, adotada.
Teste de suposição antes de construir mais: se a pessoa não concluir
os nove passos, o gargalo aparece no passo em que ela para; limiar de
revisão é qualquer passo que exija informação que ela não tem em mãos
(nota, cupom, promessa), e por isso esses passos aceitam "não sei" e
o veredito vira "confira" em vez de travar.

## Classificação de Kano (inserido 2026-12-21)

Hipótese registrada sem amostra: não há pesquisa com usuários nem
coeficientes de satisfação e insatisfação; a classe abaixo é hipótese
de produto a partir da dor documentada, não resultado de par de
perguntas funcional e disfuncional. Regra de decisão vigente:
Obrigatória incompleta reprova lançamento; Indiferente e Reversa não
entram sem justificativa registrada.

| Funcionalidade candidata | Classe Kano (hipótese) | Justificativa |
|---|---|---|
| Veredito regra por regra com fonte e data | Obrigatória | Sem isso a ferramenta promete o que não prova |
| Data limite calculada do recebimento | Obrigatória | É a pergunta que traz a pessoa à página |
| Explicar que loja física não obriga tamanho ou cor | Obrigatória | Evita briga baseada em direito que não existe |
| Lista de conferência do que levar | Unidimensional | Quanto mais completa, menos viagem perdida |
| Texto pronto para pedir a troca | Unidimensional | Reduz atrito no balcão, não decide o direito |
| Roteiro de escalada após recusa | Unidimensional | Só importa para quem já foi recusado |
| Salvar conferência no aparelho | Atrativa | Ninguém pede, mas ajuda a acompanhar o prazo |
| Selo de contagem no ícone instalado | Atrativa | Lembra das conferências salvas sem abrir o app |
| Exportar e importar salvos em JSON | Atrativa | Protege o histórico ao trocar de aparelho |
| Conta com login e sincronização em nuvem | Indiferente | Não melhora a resposta e cria risco de dado |
| Notificação promocional de ofertas de troca | Reversa | Quebra a promessa de ferramenta educativa sem venda |
| Pedir CPF para "validar" a troca | Reversa | Nenhuma regra exige; pedir afasta e expõe a pessoa |

Contagem: 12 candidatas, 3 Obrigatória, 3 Unidimensional, 3 Atrativa,
1 Indiferente e 2 Reversa. As Indiferente e Reversa ficam fora.

## Priorização CD3 (inserido 2026-12-22)

Custo de atraso é ordem de grandeza declarada, não receita medida: o
produto é gratuito e o atraso custa prazo perdido de quem usa, em
semanas de janeiro em que o presente de Natal ainda está dentro dos
7, 30 ou 90 dias. Duração é tempo até resultado utilizável.

| Item candidato | Custo de atraso por semana | Duração (semanas) | CD3 |
|---|---|---|---|
| Reconferir fontes antes do vencimento de 22/03/2027 | alto: regra vencida exibida como atual | 0,5 | maior |
| Selo e persistência das conferências salvas | médio: prazo salvo esquecido no aparelho | 0,5 | alto |
| Ajuda de classificação durável ou não durável | médio: veredito "confira" por dúvida evitável | 0,25 | alto |
| Compartilhar resumo por folha do sistema | baixo: copiar texto já resolve | 1 | baixo |
| Conta e sincronização | baixo e Reversa no Kano | 4 | menor, fora |

Fila ordenada do maior CD3 para o menor; item de data fixa (frescor
das fontes) é tratado pelo perfil de urgência e não espera a fila.
Recálculo obrigatório quando escopo, fonte ou prazo mudar.

## Pré-mortem (inserido 2026-12-23)

Premissa: é fevereiro de 2027 e o Troca Sem Briga falhou de forma
espetacular, a ponto de ninguém confiar nele. Causas plausíveis,
agrupadas, com mitigação, sinal precoce e dono:

| Causa da falha | Mitigação vigente | Sinal precoce | Dono |
|---|---|---|---|
| Regra de Procon mudou e a página seguiu afirmando a antiga | validade declarada e workflow diário de frescor que reprova vencido | alerta de frescor vermelho | manutenção do repo |
| Pessoa entendeu o veredito como garantia e brigou na loja | texto declara ferramenta educativa, sem vínculo e sem decidir pela loja, em toda tela de resultado | relato de recusa com veredito na mão | produto |
| Contagem de dias errada por um dia no limite | núcleo puro com teste de fronteira nos dias 7, 30 e 90 | teste de fronteira vermelho | núcleo de regras |
| Conferência salva sumiu ao limpar o navegador | exportação em JSON e pedido de armazenamento persistente ao salvar | relato de histórico perdido | PWA |
| Loja usou o texto pronto como ameaça e endureceu | texto educado, sem ameaça, com pedido de protocolo | retorno de loja ou Procon | produto |

## Feature toggles, preço e idiomas (catálogo ESP-01)

Sem feature toggle de lançamento ou experimento: não há servidor nem
amostra para experimento, e o parâmetro exemplo=1 é demonstração
determinística dos gates, não interruptor de funcionalidade. Se um
toggle nascer, nasce com tipo, dono, prazo de remoção e teste nos dois
estados. Precificação N/A: gratuito por decisão, sem venda. Idiomas
N/A além do pt-BR: a regra é do Código de Defesa do Consumidor
brasileiro e traduzir sem fonte local induziria erro.
