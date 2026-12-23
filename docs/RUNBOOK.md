# Troca Sem Briga: operação na semana da troca

Presente de Natal vira briga quando ninguém sabe se o prazo é 7, 30
ou 90 dias. A verificação guiada responde no aparelho da pessoa:
qual regra vale para o caso dela, até quando, o que levar e o texto
pronto para pedir a troca. Compra pela internet tem arrependimento de
7 dias do recebimento; defeito tem 30 dias em produto não durável e
90 em durável; loja física não é obrigada a trocar tamanho ou cor.
Confundir essas três regras é o defeito que este roteiro caça.

## Veredito errado é o incidente principal

Data-limite calculada um dia a menos pode fazer a pessoa desistir de
um direito que ainda tinha; um dia a mais manda ela à loja já sem
prazo. Reproduza em `npm test`: a suíte trava a contagem a partir do
recebimento e a separação entre arrependimento, defeito e troca por
gosto, com as regras em `src/regras.js` e os textos em
`src/dados.js`. Caso novo de borda, como recebimento em véspera de
feriado ou produto durável com defeito intermitente, entra primeiro
como teste falhando, depois como correção.

Texto pronto para a loja pedindo o que a lei não garante também é
defeito: a ferramenta não pode prometer troca de tamanho em loja
física como obrigação. Confira o relatório gerado em
`src/relatorio.js` lendo como consumidor leria, em voz alta se
preciso.

## Site no aparelho de quem está na loja

É PWA offline com service worker em `public/sw.js`, pensada para
funcionar no balcão, com rede ruim. Correção publicada que não chega
ao aparelho costuma ser cache antigo: confira a versão do service
worker, teste em janela anônima e rode `npm run console-check`.
`npm run build` monta o pacote, `npm run preview` serve na porta 4173
e a conferência inclui desligar a rede depois da primeira visita e
completar uma verificação inteira.

## Saúde, frescor e calendário

Disponibilidade medida pelo `uptime.yml` horário, orçamento de erro
de 1% ao mês, alerta por taxa de queima em `docs/SLO.md`. O frescor
das orientações dos Procons é cobrado por `npm run check:frescor`:
alerta novo sem incorporação reprova o CI. Em dezembro e janeiro o
tráfego e a urgência sobem juntos; defeito de veredito nessa janela
não espera a próxima rotação.

## Publicar e desfazer

Merge na main dispara o `pages.yml`. Pós-subida, percorra três casos
completos na tela publicada: internet dentro dos 7 dias, defeito em
durável dentro dos 90 e tamanho em loja física, conferindo prazo,
documentos e texto de cada um. Rollback de página é republicar o
commit anterior pelo Pages, sem tocar o que está guardado no
aparelho do usuário. Regra corrigida entra para frente, com teste e
registro no CHANGELOG, porque quem já imprimiu o texto errado
precisa achar a versão certa.

## Escalação

Mantenedor: Manoel Victor Duarte. Divergência contra orientação de
Procon entra como issue citando o órgão e a data do alerta. Relato de
usuário nunca deve trazer nome, CPF ou nota fiscal identificável.
Segurança pelo canal privado do `SECURITY.md`.
