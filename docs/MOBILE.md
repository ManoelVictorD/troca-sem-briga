# Mobile/PWA - Troca Sem Briga (ESP-07)

Breakpoint móvel testado (390x844 no gate visual e matriz de larguras A149 no nascimento), safe-area via `viewport-fit=cover`, manifest com ícones maskable distintos (etiqueta rosé sobre ameixa com carimbos 7, 30 e 90), service worker com cache versionado `troca-sem-briga-v1` só com shell público, alvo de toque de 44px ou mais e texto legível sem zoom forçado.

Manifest com app shortcuts e screenshots do diálogo de instalação (ESP-07, web.dev/W3C), enhancement com fallback: sem suporte, o app abre igual pela tela inicial.
share_target N/A justificado: parâmetro vindo de terceiro não pode preencher nem forjar a conferência (política registrada em src/lib/validators.js, só exemplo=1 é aceito); receber texto compartilhado abriria exatamente o vetor de forja que o produto evita.

## Selo, persistência e sincronização (2026-12-21 a 2026-12-23)

Selo de contagem no ícone instalado (Badging API): a contagem real é o
número de conferências salvas, atualizada ao salvar, apagar, importar
e abrir o app, com clearAppBadge ao zerar e detecção de suporte antes
da chamada em src/lib/pwa.js. Sem suporte, o caminho sem selo é o
mesmo app, sem contagem inflada. O service worker não atualiza o selo
porque não tem acesso ao armazenamento local onde os casos vivem;
quem conhece a contagem é a página, e inventar número no worker seria
selo mentiroso.

Armazenamento persistente: ao salvar uma conferência, gesto da pessoa,
o app consulta persisted() e pede persist() fora do carregamento
inicial; se negado, avisa na tela que o navegador pode apagar dados
locais sob pressão de espaço e que exportar guarda o histórico.
Estimativa de uso e cota via estimate() disponível no mesmo módulo
para diagnóstico, sem exibir número que a pessoa não pediu.

Sincronização periódica: registro com etiqueta regras-frescor e
minInterval de 24 horas declarado como piso, nunca promessa de
horário, somente após consultar a permissão periodic-background-sync.
O evento periodicsync no service worker atualiza shell e manifesto no
cache, com limite de dados de duas requisições próprias. Onde a API
não existe ou a permissão é negada, a alternativa é a atualização ao
abrir o app, que já é network-first para o shell.

Fila de escrita offline com Background Sync N/A justificado: não há
escrita para servidor nenhum; enfileirar envio inexistente seria
teatro. A escrita real é local e síncrona, com erro visível se o
armazenamento falhar. Share target segue N/A pelo vetor de forja já
registrado acima; shortcuts e screenshots seguem ativos no manifesto.
