# Mobile/PWA - Troca Sem Briga (ESP-07)

Breakpoint móvel testado (390x844 no gate visual e matriz de larguras A149 no nascimento), safe-area via `viewport-fit=cover`, manifest com ícones maskable distintos (etiqueta rosé sobre ameixa com carimbos 7, 30 e 90), service worker com cache versionado `troca-sem-briga-v1` só com shell público, alvo de toque de 44px ou mais e texto legível sem zoom forçado.

Manifest com app shortcuts e screenshots do diálogo de instalação (ESP-07, web.dev/W3C), enhancement com fallback: sem suporte, o app abre igual pela tela inicial.
share_target N/A justificado: parâmetro vindo de terceiro não pode preencher nem forjar a conferência (política registrada em src/lib/validators.js, só exemplo=1 é aceito); receber texto compartilhado abriria exatamente o vetor de forja que o produto evita.

## Selo, persistencia e sincronizacao (2026-12-21 a 2026-12-23)

Selo de contagem no icone instalado (Badging API): a contagem real e o
numero de conferencias salvas, atualizada ao salvar, apagar, importar
e abrir o app, com clearAppBadge ao zerar e deteccao de suporte antes
da chamada em src/lib/pwa.js. Sem suporte, o caminho sem selo e o
mesmo app, sem contagem inflada. O service worker nao atualiza o selo
porque nao tem acesso ao armazenamento local onde os casos vivem;
quem conhece a contagem e a pagina, e inventar numero no worker seria
selo mentiroso.

Armazenamento persistente: ao salvar uma conferencia, gesto da pessoa,
o app consulta persisted() e pede persist() fora do carregamento
inicial; se negado, avisa na tela que o navegador pode apagar dados
locais sob pressao de espaco e que exportar guarda o historico.
Estimativa de uso e cota via estimate() disponivel no mesmo modulo
para diagnostico, sem exibir numero que a pessoa nao pediu.

Sincronizacao periodica: registro com etiqueta regras-frescor e
minInterval de 24 horas declarado como piso, nunca promessa de
horario, somente apos consultar a permissao periodic-background-sync.
O evento periodicsync no service worker atualiza shell e manifesto no
cache, com limite de dados de duas requisicoes proprias. Onde a API
nao existe ou a permissao e negada, a alternativa e a atualizacao ao
abrir o app, que ja e network-first para o shell.

Fila de escrita offline com Background Sync N/A justificado: nao ha
escrita para servidor nenhum; enfileirar envio inexistente seria
teatro. A escrita real e local e sincrona, com erro visivel se o
armazenamento falhar. Share target segue N/A pelo vetor de forja ja
registrado acima; shortcuts e screenshots seguem ativos no manifesto.
