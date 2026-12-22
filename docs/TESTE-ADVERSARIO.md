# Teste adversário - Troca Sem Briga (baseline A21/A54)

Tentativas de quebrar o resultado e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Contagem errada por um dia** (recebido em 19/12, limite em 26/12): dia 26 ainda dentro com aviso de último dia, dia 27 vencido, fronteiras exatas em `tests/mutacao-reforco.test.js`.
2. **Caso completo limpo** (internet, arrependimento, durável, recebido em 19/12, nota, embalagem intacta): dentro do prazo até 26/12/2026, 4 dias restantes em 22/12, testado.
3. **Loja física sem promessa**: acordo, nunca direito inventado por tamanho ou cor, testado + invariante no fuzz.
4. **Não sei em tudo** (tipo do produto e promessa incertos): confira com cada ponto explicado, nunca dentro do prazo por chute quando a faixa de 31 a 90 dias decide, testado.
5. **Data impossível ou futura** (30/02, ano absurdo, recebimento no futuro): erro legível, nunca prazo absurdo nem exceção, testado + fuzz.
6. **Recusa de direito claro**: sinal grave e bloco de escalada com Procon e consumidor.gov.br, testado.
7. **Depois do prazo**: prazo-vencido com outros caminhos (garantia, promessa, defeito oculto, acordo), sem promessa de recuperação paga, testado.
8. **Crédito oferecido como única saída**: atenção explicando que dentro do prazo a escolha não é só vale, testado.
9. **XSS em produto, loja ou rótulo salvo** (`<img onerror>`): vira texto, nenhum elemento criado, `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
10. **Importação maliciosa**: JSON estranho, gigante (mais de 200 mil caracteres, recusado antes de ler) ou com chaves extras como senha: erro legível ou descarte, nunca exceção, `tests/store-validators.test.js`.
11. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra, testado.
12. **Parâmetro de URL forjado** (`?hoje=2027-01-01`, `?prazo=90`, `?veredito=dentro`): ignorado, só `exemplo=1` é aceito e nenhum parâmetro muda regra, prazo ou veredito, testado.
13. **O app decidindo pela loja**: proibido por construção (sem `fetch`/XHR no código, aviso educativo visível) e travado em teste estático.
