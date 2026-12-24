# Dicionário de dados - Troca Sem Briga

As regras em `src/lib/dados.js` declaram aqui: nome da regra, fonte nomeada (Procon de Passo Fundo, Procon Sorriso e Código de Defesa do Consumidor, Lei 8.078/1990), data de conferência (18/12/2026, com atualização do conjunto em 22/12/2026), validade (22/03/2027) e o que acontece quando vence: o teste de frescor e o workflow diário reprovam dado vencido em silêncio. Os prazos (`PRAZOS`: arrependimento 7 dias, defeito 30 dias não durável, 90 dias durável, conserto do fornecedor 30 dias) são os declarados pelas fontes; número que a fonte não publica não é inventado. As conferências salvas (`troca-sem-briga:casos:v1`, só no aparelho) guardam apenas as respostas da pessoa, incluindo produto e loja opcionais em texto truncado, sem CPF, senha ou cartão. Campo novo entra neste dicionário na mesma mudança que o cria.

## Contrato de dados (inserido 2026-12-19)

Contrato executável por teste, sem warehouse: cada regra em
src/lib/dados.js declara fonte nomeada, dataFonte e o conjunto declara
atualizadoEm e validoAte em FRESCOR; o teste de frescor e o workflow
diário reprovam divergência ou vencimento. Dono do contrato: núcleo de
regras. SLA de frescor: reconferência antes de 22/03/2027. Caso salvo
tem contrato próprio: chave troca-sem-briga:casos:v1, no máximo 20
casos, entrada normalizada por validators.js na leitura e na escrita,
texto truncado, sem CPF, senha ou cartão; importação acima de 200 mil
caracteres é recusada e arquivo fora do formato é descartado.

## Camada semântica de métricas (inserido 2026-12-21)

Definição única versionada, consumida pela tela, pelo relatório e
pela exportação sem recálculo divergente: conferência concluída é o
veredito exibido com prazo e texto pronto; pendência do selo é o
número de conferências salvas no aparelho; prazo restante é dias
corridos da data de hoje até a data limite calculada pelo núcleo.
Entidade: conferência. Dimensões: canal, motivo, tipo de produto e
veredito. Agregação: contagem simples local, sem telemetria de
terceiros. Dono: produto. Dashboard e BI externos N/A: não há coleta,
logo não há métrica de uso real para publicar sem inventar número.

## Modelo dimensional, variação lenta e fato sem fato (2026-12-20, 2026-12-22 e 2026-12-23)

Sem warehouse nem BI, a modelagem dimensional física é N/A por
superfície inexistente; o modelo lógico que governa o dado local é
este: grão da conferência é uma linha por caso avaliado; dimensões
desnormalizadas são canal, motivo, tipo e situação, com rótulos em
ROTULOS_OPCAO. Variação lenta tipo 2 aplicada onde o histórico
importa de verdade, nas regras: cada versão da regra guarda fonte,
dataFonte e vigência do conjunto (atualizadoEm até validoAte); regra
nova abre vigência nova sem apagar a anterior do histórico do repo, e
o veredito cita a fonte vigente na data da conferência. Fato sem fato
aplicado à cobertura: a combinação canal por motivo por tipo sem
medida numérica é a tabela de cobertura que responde o que não tem
regra de obrigação, como loja física com arrependimento, sem inventar
medida artificial; ausência de obrigação é informação, não linha
perdida. Unicidade e reconciliação provadas por teste do núcleo:
mesma entrada, mesmo veredito, em tela, relatório e exportação.
