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

## Arvore de oportunidade e solucao (OST, inserido 2026-12-20)

Resultado mensuravel: a pessoa sai da pagina sabendo qual regra vale
para o caso dela, ate quando pode pedir e com o texto pronto, sem
enviar dado nenhum. Oportunidades observadas no uso documentado dos
Procons em dezembro de 2026: nao saber se o prazo e 7, 30 ou 90 dias;
achar que a loja fisica e obrigada a trocar tamanho ou cor; nao saber
o que levar; e desistir na primeira recusa sem saber escalar.
Solucoes comparadas para a oportunidade principal (prazo certo):
(1) tabela estatica de prazos, rejeitada porque nao cruza canal,
motivo, tipo e promessa; (2) calculadora de data isolada, rejeitada
porque entrega a data sem a regra nem o texto; (3) conferencia guiada
regra por regra com fonte, data limite, lista e texto pronto, adotada.
Teste de suposicao antes de construir mais: se a pessoa nao concluir
os nove passos, o gargalo aparece no passo em que ela para; limiar de
revisao e qualquer passo que exija informacao que ela nao tem em maos
(nota, cupom, promessa), e por isso esses passos aceitam "nao sei" e
o veredito vira "confira" em vez de travar.

## Classificacao de Kano (inserido 2026-12-21)

Hipotese registrada sem amostra: nao ha pesquisa com usuarios nem
coeficientes de satisfacao e insatisfacao; a classe abaixo e hipotese
de produto a partir da dor documentada, nao resultado de par de
perguntas funcional e disfuncional. Regra de decisao vigente:
obrigatoria incompleta reprova lancamento; indiferente e reversa nao
entram sem justificativa registrada.

| Funcionalidade candidata | Classe Kano (hipotese) | Justificativa |
|---|---|---|
| Veredito regra por regra com fonte e data | obrigatoria | Sem isso a ferramenta promete o que nao prova |
| Data limite calculada do recebimento | obrigatoria | E a pergunta que traz a pessoa a pagina |
| Explicar que loja fisica nao obriga tamanho ou cor | obrigatoria | Evita briga baseada em direito que nao existe |
| Lista de conferencia do que levar | desempenho | Quanto mais completa, menos viagem perdida |
| Texto pronto para pedir a troca | desempenho | Reduz atrito no balcao, nao decide o direito |
| Roteiro de escalada apos recusa | desempenho | So importa para quem ja foi recusado |
| Salvar conferencia no aparelho | atrativa | Ninguem pede, mas ajuda a acompanhar o prazo |
| Selo de contagem no icone instalado | atrativa | Lembra das conferencias salvas sem abrir o app |
| Exportar e importar salvos em JSON | atrativa | Protege o historico ao trocar de aparelho |
| Conta com login e sincronizacao em nuvem | indiferente | Nao melhora a resposta e cria risco de dado |
| Notificacao promocional de ofertas de troca | reversa | Quebra a promessa de ferramenta educativa sem venda |
| Pedir CPF para "validar" a troca | reversa | Nenhuma regra exige; pedir afasta e expoe a pessoa |

Contagem: 12 candidatas, 3 obrigatorias, 3 de desempenho, 3 atrativas,
1 indiferente e 2 reversas. As indiferentes e reversas ficam fora.

## Priorizacao CD3 (inserido 2026-12-22)

Custo de atraso e ordem de grandeza declarada, nao receita medida: o
produto e gratuito e o atraso custa prazo perdido de quem usa, em
semanas de janeiro em que o presente de Natal ainda esta dentro dos
7, 30 ou 90 dias. Duracao e tempo ate resultado utilizavel.

| Item candidato | Custo de atraso por semana | Duracao (semanas) | CD3 |
|---|---|---|---|
| Reconferir fontes antes do vencimento de 22/03/2027 | alto: regra vencida exibida como atual | 0,5 | maior |
| Selo e persistencia das conferencias salvas | medio: prazo salvo esquecido no aparelho | 0,5 | alto |
| Ajuda de classificacao duravel ou nao duravel | medio: veredito "confira" por duvida evitavel | 0,25 | alto |
| Compartilhar resumo por folha do sistema | baixo: copiar texto ja resolve | 1 | baixo |
| Conta e sincronizacao | baixo e reversa no Kano | 4 | menor, fora |

Fila ordenada do maior CD3 para o menor; item de data fixa (frescor
das fontes) e tratado pelo perfil de urgencia e nao espera a fila.
Recalculo obrigatorio quando escopo, fonte ou prazo mudar.

## Pre-mortem (inserido 2026-12-23)

Premissa: e fevereiro de 2027 e o Troca Sem Briga falhou de forma
espetacular, a ponto de ninguem confiar nele. Causas plausiveis,
agrupadas, com mitigacao, sinal precoce e dono:

| Causa da falha | Mitigacao vigente | Sinal precoce | Dono |
|---|---|---|---|
| Regra de Procon mudou e a pagina seguiu afirmando a antiga | validade declarada e workflow diario de frescor que reprova vencido | alerta de frescor vermelho | manutencao do repo |
| Pessoa entendeu o veredito como garantia e brigou na loja | texto declara ferramenta educativa, sem vinculo e sem decidir pela loja, em toda tela de resultado | relato de recusa com veredito na mao | produto |
| Contagem de dias errada por um dia no limite | nucleo puro com teste de fronteira nos dias 7, 30 e 90 | teste de fronteira vermelho | nucleo de regras |
| Conferencia salva sumiu ao limpar o navegador | exportacao em JSON e pedido de armazenamento persistente ao salvar | relato de historico perdido | PWA |
| Loja usou o texto pronto como ameaca e endureceu | texto educado, sem ameaca, com pedido de protocolo | retorno de loja ou Procon | produto |

## Feature toggles, preco e idiomas (catalogo ESP-01)

Sem feature toggle de lancamento ou experimento: nao ha servidor nem
amostra para experimento, e o parametro exemplo=1 e demonstracao
deterministica dos gates, nao interruptor de funcionalidade. Se um
toggle nascer, nasce com tipo, dono, prazo de remocao e teste nos dois
estados. Precificacao N/A: gratuito por decisao, sem venda. Idiomas
N/A alem do pt-BR: a regra e do Codigo de Defesa do Consumidor
brasileiro e traduzir sem fonte local induziria erro.
