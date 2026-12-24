# Design - Troca Sem Briga

## Identidade atribuída (lote 22/12/2026)

**A etiqueta de presente pendurada por um cordão no balcão de trocas como estrutura da página.** A metáfora organiza a composição inteira, não enfeita um formulário: o topo é ameixa escura com a etiqueta rosé girada, furo e cordão listrado, o "De / Para" de quem deu o presente e três carimbos circulares com os prazos que decidem a troca (7 dias de arrependimento fora da loja, 30 de defeito não durável, 90 de defeito durável). O formulário é uma trilha numerada de nove passos com discos sobre uma linha tracejada. O resultado é um vale-troca perfurado na cor do veredito, com a fita do prazo do recebimento até a data limite e o texto pronto numa caixa de etiqueta. Cada regra ganha selo textual próprio ("A seu favor" / "Confira" / "Não cobre" / "Escale") e borda na cor do nível.

Nenhuma cor da paleta Armadaine (`#0A1628`, `#00D4B8`, `#FFB020`): trava em `tests/static.test.js`. Nenhum logo ou marca de loja ou governo imitado: a etiqueta é genérica e o aviso educativo declara que não há vínculo com loja, Procon ou governo. Nenhum layout de outro projeto: é etiqueta pendurada, trilha de passos e vale-troca, estrutura própria deste produto.

## Referências criativas consultadas (baseline A140-A147, regras 65-67)

Referências nomeadas consideradas antes de codar: Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro, David Heckhoff, ITom, Naresh Khatri, Jay Perry, GSAP ScrollTrigger, Lenis, Three.js, OGL e as skills oil-ui, superdesign-skill, ui-craft e designtaste. Registro por decisão:

- **Identidade:** adotada a direção de objeto físico brasileiro (etiqueta de presente com cordão e carimbo de balcão) como assinatura, na linha de composição tipográfica forte das referências nomeadas; rejeitado arquétipo de painel jurídico genérico e qualquer recoloração de projeto irmão.
- **Layout:** adaptada a coluna única de balcão com trilha numerada, porque a pessoa responde em sequência no celular, muitas vezes dentro da loja; rejeitado hero centralizado com cards iguais e formulário em grade.
- **Movimento:** movimento real e coerente sem biblioteca pesada: a etiqueta balança de leve pelo cordão, os carimbos entram como carimbada, a fita do prazo preenche até os dias decorridos e o vale-troca sobe ao montar; GSAP ScrollTrigger, Lenis, Three.js e OGL avaliados e rejeitados para este tipo de interface (ferramenta de conferência rápida no celular, orçamento de performance apertado, sem cena 3D nem rolagem coreografada que ajude a decidir). Movimento reduzido desliga as animações.
- **Tipografia:** Liberation Sans auto-hospedada em woff2 com subset do próprio arquivo (licença SIL OFL conferida), títulos pesados e caixa mista; rejeitada fonte externa de CDN por privacidade, performance e determinismo da regressão visual.
- **Stack justificada (A149):** Vite + JavaScript puro com módulos testáveis, comparado a Astro e a framework de UI: a página é uma ferramenta local de uma tela com estado pequeno; Astro traria ilhas e build mais pesado sem ganho para o usuário, e framework de UI aumentaria o JavaScript inicial muito além do necessário. HTML, CSS e JS puros aqui são a escolha certa medida, não teto criativo: orçamento declarado em `docs/PERFORMANCE.md` (JS inicial até 200 KB gzip, CSS até 50 KB gzip, fontes até 100 KB woff2 por arquivo) e medido no gate. Degradação sem JavaScript mostra aviso legível; sem WebGL nada quebra porque não há WebGL; economia de dados é respeitada pelo shell leve e offline.
- **Anti-referências:** gradiente roxo de IA, card genérico recolordido, ilustração de banco de imagem, selo sobrepondo linha, texto pequeno poluindo a tela, imagem estática de projeto como prova. Prova é a interface real: screenshots versionados e olhados, fita do prazo calculada do caso real.

## Tokens (versionados em `src/styles.css`, `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--papel` / `--papel-cartao` / `--etiqueta` | `#fff7f0` / `#fffdf9` / `#fdeeda` | fundo rosé, superfície do balcão e etiqueta |
| `--tinta` / `--tinta-suave` | `#2e1538` / `#5c4763` | texto principal e secundário |
| `--ameixa` / `--ameixa-clara` | `#3d1d4e` / `#f3e8f7` | topo, discos de passo, promessa da loja |
| `--coral` / `--coral-fundo` | `#b23a2e` / `#fbe9e2` | carimbo 7, botão principal, foco, opção marcada |
| `--menta` / `--menta-fundo` | `#14634a` / `#e2f2e9` | carimbo 90, dentro do prazo, regra a favor |
| `--dourado` / `--dourado-fundo` | `#7a4d00` / `#fdf0d0` | carimbo 30, acordo e confira |
| `--vermelho` / `--vermelho-fundo` | `#9e1b1b` / `#f9e3e3` | prazo vencido, não cobre, escalada |
| `--borda` / `--linha-form` | `#e3cdb4` / `#9a7b8f` | bordas e linha da trilha |
| `--fonte-titulo` / `--fonte-corpo` | Liberation Sans embutida (woff2, OFL) | títulos pesados e leitura |
| `--esp-1..4`, `--raio`, `--sombra` | escala de respiro | espaçamento consistente |

Cor nunca é o único sinal: cada vale-troca traz o veredito em frase completa, cada regra traz selo textual e cada carimbo traz o prazo por extenso. Contraste conferido pelo axe nos 3 viewports (regra de contraste ligada, zero critical/serious) e alvo de toque de 44px ou mais.

## Componentes

- **Etiqueta pendurada**: topo ameixa com etiqueta rosé girada, cordão, "De / Para", nome empilhado e carimbos 7, 30 e 90.
- **Trilha de passos**: nove perguntas numeradas com discos sobre linha tracejada, opções em `fieldset` com alvo de 44px e ajuda curta sob a data.
- **Botão principal**: coral em pílula, com hover, active e desabilitado estilizados.
- **Vale-troca do veredito**: borda tracejada na cor do veredito, kicker de conferência local, detalhe em frase completa e fita do prazo com marcos de recebimento e limite.
- **Regras**: itens com borda esquerda na cor do nível, selo textual, título, explicação e fonte+data em texto suave.
- **Lista de conferência e texto pronto**: o que levar e a mensagem educada com botão de copiar, em caixa de etiqueta.
- **Bloco de escalada**: moldura vermelha com passos numerados quando a loja recusou.
- **Roteiro e alertas**: lista numerada do pedido e lista de alertas antes de ir à loja.

## Estados, responsivo e matriz de larguras (A149/A150)

Carregando (skeleton com aria-busy no boot e na importação, sem salto de layout), vazio (antes da conferência), erro (preenchimento, com recuperação), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, hover/focus/active com foco visível (`:focus-visible`), desabilitado estilizado, `prefers-reduced-motion` respeitado e impressão limpa. Breakpoints em 900px (etiqueta e texto empilham), 640px (campos duplos em uma coluna, botão principal inteiro) e 380px (carimbos e marcos da fita compactos). Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920px mais paisagem de celular e tablet verificada no nascimento com rolagem até o fim, zero rolagem horizontal, alinhamento conferido e capturas olhadas nas larguras-chave; gate executável cobre 1440x900, 768x1024 e 390x844 com regressão visual, axe e console zero.

## Jornada da tarefa principal (inserido 2026-12-22)

Ator: quem ganhou o presente e quer trocar sem briga. Cenário: em
casa ou já na loja, celular na mão, nota talvez perdida. Expectativa:
saber se tem direito, até quando e o que dizer. Pensamentos e emoções
abaixo são hipótese marcada como hipótese, não pesquisa.

| Fase | Ação | Pensamento e emoção (hipótese) | Dor e oportunidade |
|---|---|---|---|
| Chegada | Lê os carimbos 7, 30 e 90 | "O meu caso é qual desses?" alívio por ver os três | Dor: juridiquês. Oportunidade: carimbo em linguagem comum, dono design |
| Conferência | Responde os nove passos | "Não sei se é durável" insegurança | Dor: classificação. Oportunidade: ajuda no passo 3, dono UX |
| Veredito | Lê vale-troca e fita do prazo | "Ainda dá tempo" ou "perdi o prazo" | Dor: data abstrata. Oportunidade: fita com marcos, dono design |
| Preparo | Copia texto pronto e confere a lista | "Vou falar isso sem brigar" confiança | Dor: medo do balcão. Oportunidade: texto educado, dono produto |
| Balcão | Pede a troca com protocolo | tensão até a resposta da loja | Dor: recusa. Oportunidade: roteiro de escalada, dono produto |
| Depois | Salva a conferência | "Fica guardado se eu precisar" | Dor: esquecer o prazo. Oportunidade: selo no ícone, dono PWA |

## Blueprint de serviço (inserido 2026-12-23)

Linha de interação: a pessoa responde, lê o veredito, copia o texto e
pede a troca na loja. Ações visíveis da organização: a página mostra
regra com fonte e data, lista, texto pronto e escalada. Linha de
visibilidade: abaixo dela, o núcleo puro calcula prazo e veredito, o
validador saneia a entrada e a guarda local salva só no aparelho.
Linha de interação interna: processos de apoio são o workflow diário
de frescor das fontes, o CI com gates e a sincronização periódica do
shell. Evidência em cada ponto de contato: carimbos no topo, vale-
troca com fita, fonte e data em cada regra, toast ao salvar e selo no
ícone instalado. Falha de bastidor ligada ao passo visível: fonte
vencida reprova o frescor antes de virar regra errada na tela.

## Percurso cognitivo (inserido 2026-12-21)

Primeira vez, passo a passo: (1) chegada, a pessoa tenta o resultado
certo porque os carimbos nomeiam os três prazos e o botão diz
"Conferir meu caso"; percebe a ação pela navegação e pela trilha
numerada; associa ação ao resultado pelo título em pergunta; vê
progresso pelos discos numerados. (2) Passos 1 a 3, opções em
linguagem de balcão, com ajuda de classificação no passo 3: falha
registrada antes era não saber durável ou não durável, corrigida com
ajuda em popover e opção "não sei" que não trava. (3) Data do
recebimento, ajuda explica defeito oculto: associação correta porque
a ajuda está sob o campo. (4) Nota, embalagem e promessa aceitam "não
sei": progresso visível sem beco. (5) Resultado, vale-troca primeiro,
regra por regra depois: a pessoa vê o desfecho antes do detalhe.
Falha restante conhecida: quem chega pela loja física esperando
obrigação lê "acordo" como derrota; o texto do veredito nomeia o
caminho de acordo na primeira frase para corrigir a leitura.

## Divulgação progressiva e arquitetura da informação (2026-12-19 e 2026-12-20)

Nível 1, tela inicial: carimbos, pergunta dos nove passos e botão de
conferir. Nível 2, atrás de controle rotulado ou depois do veredito:
ajuda de classificação no passo 3, regra por regra com fonte, lista de
conferência, texto pronto, escalada, salvos e fontes. Nenhum terceiro
nível. Card sorting e tree testing como protocolo registrado, sem
amostra inventada: agrupamento esperado dos rótulos (conferir, salvos,
fontes) conferido por leitura de mesa contra a navegação real; tarefas
de tree testing definidas para quando houver participantes: "onde
vejo até quando posso trocar?", "onde ficam minhas conferências?" e
"de onde vem a regra dos 7 dias?", medindo sucesso, diretividade e
tempo, com limiar de revisão se a primeira escolha não for a seção
certa. Até haver amostra, o resultado é hipótese, não validação.
