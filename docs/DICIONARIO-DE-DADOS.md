# Dicionário de dados - Troca Sem Briga

As regras em `src/lib/dados.js` declaram aqui: nome da regra, fonte nomeada (Procon de Passo Fundo, Procon Sorriso e Código de Defesa do Consumidor, Lei 8.078/1990), data de conferência (18/12/2026, com atualização do conjunto em 22/12/2026), validade (22/03/2027) e o que acontece quando vence: o teste de frescor e o workflow diário reprovam dado vencido em silêncio. Os prazos (`PRAZOS`: arrependimento 7 dias, defeito 30 dias não durável, 90 dias durável, conserto do fornecedor 30 dias) são os declarados pelas fontes; número que a fonte não publica não é inventado. As conferências salvas (`troca-sem-briga:casos:v1`, só no aparelho) guardam apenas as respostas da pessoa, incluindo produto e loja opcionais em texto truncado, sem CPF, senha ou cartão. Campo novo entra neste dicionário na mesma mudança que o cria.

## Contrato de dados (inserido 2026-12-19)

Contrato executavel por teste, sem warehouse: cada regra em
src/lib/dados.js declara fonte nomeada, dataFonte e o conjunto declara
atualizadoEm e validoAte em FRESCOR; o teste de frescor e o workflow
diario reprovam divergencia ou vencimento. Dono do contrato: nucleo de
regras. SLA de frescor: reconferencia antes de 22/03/2027. Caso salvo
tem contrato proprio: chave troca-sem-briga:casos:v1, no maximo 20
casos, entrada normalizada por validators.js na leitura e na escrita,
texto truncado, sem CPF, senha ou cartao; importacao acima de 200 mil
caracteres e recusada e arquivo fora do formato e descartado.

## Camada semantica de metricas (inserido 2026-12-21)

Definicao unica versionada, consumida pela tela, pelo relatorio e
pela exportacao sem recalculo divergente: conferencia concluida e o
veredito exibido com prazo e texto pronto; pendencia do selo e o
numero de conferencias salvas no aparelho; prazo restante e dias
corridos da data de hoje ate a data limite calculada pelo nucleo.
Entidade: conferencia. Dimensoes: canal, motivo, tipo de produto e
veredito. Agregacao: contagem simples local, sem telemetria de
terceiros. Dono: produto. Dashboard e BI externos N/A: nao ha coleta,
logo nao ha metrica de uso real para publicar sem inventar numero.

## Modelo dimensional, variacao lenta e fato sem fato (2026-12-20, 2026-12-22 e 2026-12-23)

Sem warehouse nem BI, a modelagem dimensional fisica e N/A por
superficie inexistente; o modelo logico que governa o dado local e
este: grao da conferencia e uma linha por caso avaliado; dimensoes
desnormalizadas sao canal, motivo, tipo e situacao, com rotulos em
ROTULOS_OPCAO. Variacao lenta tipo 2 aplicada onde o historico
importa de verdade, nas regras: cada versao da regra guarda fonte,
dataFonte e vigencia do conjunto (atualizadoEm ate validoAte); regra
nova abre vigencia nova sem apagar a anterior do historico do repo, e
o veredito cita a fonte vigente na data da conferencia. Fato sem fato
aplicado a cobertura: a combinacao canal por motivo por tipo sem
medida numerica e a tabela de cobertura que responde o que nao tem
regra de obrigacao, como loja fisica com arrependimento, sem inventar
medida artificial; ausencia de obrigacao e informacao, nao linha
perdida. Unicidade e reconciliacao provadas por teste do nucleo:
mesma entrada, mesmo veredito, em tela, relatorio e exportacao.
