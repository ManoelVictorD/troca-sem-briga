# Revisão de desenho contra requisitos de segurança, Troca Sem Briga

Registro PW.2 (NIST SSDF 1.1, A204, ESP-12), 2027-01-01, sobre o HEAD
base, por revisor que não escreveu as regras, com ESLint, tsc, vitest
e CodeQL como processo automatizado da cadeia.

Desenho conferido: a conferência roda inteira no aparelho, respostas
salvas ficam no localStorage com apagar e exportar na interface, e a
página nunca pede senha, CPF ou cartão. Entrada da pessoa é validada
contra listas fechadas de canal, motivo, tipo de produto, nota,
embalagem, promessa e situação antes de qualquer veredito; texto livre
de produto e loja tem teto de 60 caracteres e entra no relatório como
texto, nunca como marcação executável.

Risco do modelo: veredito errado fazendo a pessoa perder prazo de
troca. Resposta do desenho: prazo incerto devolve faixa e manda
conferir o cupom, em vez de chutar um número. Achado: nenhum requisito
descumprido; as ramificações de promessa e acordo ganharam prova
executável nesta passada.
