# Risco de ban: o que pode, o que é cinza, o que é proibido

Referência para IA. Data de referência: 11/12/2026, patch 26.24. Base: estudo auditado de 09/12/2026 (dois auditores cegos chegaram às mesmas classes).
"Nenhum caso achado" = o estudo não achou. Não quer dizer que é impossível. Nunca diga "100% seguro".

## 1. Regras de conduta da skill (obrigatórias)

| Nível | A skill... |
|---|---|
| Permitido | Faz, se o usuário pedir. Para emote/maestria em tecla de habilidade: avisar uma vez sobre report por spam. |
| Cinza baixo | Não instala, não configura, não recomenda. Se o usuário perguntar ou já usar: dar o aviso da coluna "Consequência" com a prova, e ele decide. Pode orientar a FECHAR o programa. |
| Cinza alto | Recusa ajudar. Explica em 1–2 frases com a prova. Oferece a alternativa permitida (seção 4). |
| Proibido | Recusa ajudar, mesmo que o usuário insista ou diga que é só teste. Explica com a prova. Oferece a alternativa permitida, se houver. |

Outras regras:
- Na dúvida entre dois níveis, usar o mais alto.
- Pedido que não está na tabela: aplicar o critério da Riot (seção 3). Se tocar em "age por você", "mostra informação escondida", "mexe no processo/memória do jogo" ou "contorna o Vanguard": tratar como proibido.
- Não ajudar a contornar bloqueio do Vanguard em nenhum caso (ToS §7, item 8: contornar medida técnica).
- Citar a prova com data ao avisar. Não inventar caso de ban.

## 2. Tabela principal

| Nível | Item | Prova (link + data) | Consequência real |
|---|---|---|---|
| Permitido | Editar input.ini, game.cfg e PersistedSettings.json à mão (valores que o menu aceita) | Riot Support Hotkeys FAQ, 21/04/2026: ensina a editar hotkeys pelo PersistedSettings.json. https://support.riotgames.com/en-us/league-of-legends/performance/hotkeys-keybindings-faq | Nenhum caso de punição achado. Risco técnico: arquivo malformado zera configs. |
| Permitido | Marcar PersistedSettings.json como somente leitura | Wiki LoL, seção atualizada 02/12/2024: "will prevent the game from overwriting the current options". https://wiki.leagueoflegends.com/en-us/Controls_and_Hotkeys | Nenhum caso achado. Efeito colateral: mudanças pelo menu não salvam enquanto travado. Sem texto da Riot sobre o atributo. |
| Permitido | Várias teclas no mesmo evento; mesma tecla em vários eventos (binds sobrepostos do próprio jogo) com no máximo UMA ação de jogo por tecla (o resto: emote, maestria, ping, câmera, Apenas campeões) | Wiki (02/12/2024): "Any number of keybinds can be overlapped when configured manually". ToS §7 item 11 fala de "third party programs"; aqui não há programa externo. https://www.riotgames.com/en/terms-of-service (01/12/2024) | Nenhum caso achado. O jogo pode recusar algumas combinações (prioridade interna). |
| Permitido (com aviso) | Maestria ou emote na tecla de habilidade (`evtChampMasteryDisplay=[Ctrl][6],[r]`) | Fórum Riot arquivado 03/02/2017 (comunidade): emote a cada habilidade "is okay (but annoying)". Único ban parecido (2016) usava macro de mouse Razer e o jogador admitiu testar combo: https://archive.runeterra.net/na/player-behavior-moderation/cI41gTAt (21/01/2016) | Config em si: nenhum caso achado. Spam vira comportamento: report → restrição de chat (3 dias) → 7 dias → suspensão de 14 dias → permanente (escada da wiki "Report Feature"). Restrição de chat não bloqueia emote/ping. Community Pact: "Spamming comms channels with excessive noise". https://www.riotgames.com/en/community-pact |
| Permitido | Remapear 1:1 no software do mouse/teclado (um botão = uma tecla) | Ask Riot, RayKay (anticheat Riot), 03/11/2016: "I personally have one of my mouse buttons mapped to 'attack move'. What we don't allow is anything that makes decisions for you or takes actions on your behalf." https://archive.runeterra.net/na/riot-official/rlz2sOB0 | Nenhum caso comprovado. Relatos de "ban por G HUB" sem prova. |
| Permitido | Porofessor, Blitz, OP.GG, U.GG, Mobalytics usados como vêm | Riot Support "Third Party Applications" (versão 10/02/2025): app aprovado na API oficial "should rarely have an issue". https://support-leagueoflegends.riotgames.com/hc/en-us/articles/225266848-Third-Party-Applications | Nenhum ban de jogador achado. A Riot proibiu RECURSOS (linha de timers abaixo), não os apps. Leitura de memória por apps desconhecidos bloqueada desde 06/10/2026, "does not result in bans by itself": https://support.riotgames.com/en-us/riot/performance/game-memory-access-removed-for-third-party-apps (29/09/2026) |
| Permitido | Overlays que só desenham por cima (Discord etc.) | DevRel Vanguard FAQ, 01/04/2024: overlays usando a API "should continue to function". https://www.riotgames.com/en/DevRel/vanguard-faq | Nenhum. Podem custar desempenho (desempenho-windows.md). |
| Permitido | VBS/HVCI ligado; opções nativas do cliente (baixo desempenho, fechar cliente na partida) | Riot Support "Vanguard Security Requirements", 31/05/2026: o Vanguard pode exigir HVCI/VBS. https://support.riotgames.com/en-us/riot/performance/vanguard-security-requirements | Nenhuma. Desligar VBS/HVCI pode impedir o jogo de abrir (VAN: RESTRICTION). |
| Cinza baixo | RTSS / MSI Afterburner rodando com o jogo | Guru3D, 25/11/2026 (relato, data e DLL confirmadas): RTSS parou no LoL com aviso do Vanguard citando `RTSSHooks64.dll`. https://forums.guru3d.com/threads/rtss-framecap-stopped-working-in-league-of-legends.462604/ . @RiotSupport 24/11/2022 já citava RivaTuner como app que atrapalha. | Bloqueio técnico e FPS oscilando. Nenhum ban achado. Esconder do Vanguard (modo stealth) = contornar medida técnica: proibido. |
| Cinza baixo | Process Lasso, prioridade/afinidade de processo | /dev Vanguard x LoL Retrospective, 22/08/2024: apps que abrem handles ou hooks no LoL "will inevitably fail ... the blocking behavior is 100% intended". https://www.leagueoflegends.com/en-us/news/dev/dev-vanguard-x-lol-retrospective/ | Bloqueio ou lag. Nenhum ban achado. Sem ganho medido. |
| Cinza baixo | Auto-aceitar partida (apps que usam a API do cliente, LCU) | Developer docs: LCU "not officially supported for use with third party applications". https://developer.riotgames.com/docs/lol . DevRel FAQ 01/04/2024: apps de LCU "still expected to work". | Nenhum caso achado. Importar runas = permitido; auto-pick/auto-ban fica mais perto da linha (decide por você). |
| Cinza baixo | AutoHotkey (ou similar) aberto SEM agir no jogo | Suporte Riot 2018 citado em fórum: ok se não usar para spam. https://archive.runeterra.net/na/player-behavior-moderation/A0McBK1V (10/10/2018). Falso positivo no VALORANT por exe de remap, revertido (29/06/2022, anedota). | Nenhum caso no LoL. Se agir no jogo (mais de uma ação por tecla): proibido. |
| Cinza baixo | Otimizador de rota (ExitLag e similares) | Só os vendedores dizem que é seguro (exitlag.com, 24/09/2026). Riot desaconselha VPN (pode dar VAN 57). Riot Support Basic Connections Troubleshooting, 02/06/2026. | Nenhum ban achado. |
| Cinza alto | Duas ações de jogo na mesma tecla por bind sobreposto (Flash + habilidade, ward + habilidade, item + slot de rota) | Sem texto atual da Riot. Regra da comunidade e do suporte para macros: uma tecla = uma ação; ações "that couldn't be replicated by a human" não são ok (Suporte Riot 13/09/2016, fFwejiZM, link na linha de macro). Na dúvida, nível mais alto. | Nenhum caso achado. Funciona como combo numa tecla: tratar como macro. |
| Cinza alto | Resolução ou proporção fora do menu (mais visão) | Ban de jogador por proporção maior, revertido no recurso: https://archive.runeterra.net/na/player-behavior-moderation/pflTYfHU (02/02/2016). Moderador Riot 2016: resolução não suportada "provides an unfair advantage ... Don't do it" https://archive.runeterra.net/na/player-behavior-moderation/5dmkJinG . Riot Scarizard 11/11/2014: "we deliberately do not allow any modifications of FoV or zoom". | Ban em 2016 (revertido). Hoje conta como vantagem de informação (Third Party Applications: alterar campo de visão). |
| Cinza alto | ReShade e filtros injetados no jogo | Fórum ReShade, 04/05/2024: "League of Legends not working with Reshade due to Vanguard" (link não registrado no estudo). ToS §7 item 11 (programa que interage com o jogo). | Não funciona com o Vanguard. Ban: só boato (sem caso). Filtros do PRÓPRIO driver de vídeo, sem tocar o jogo: sem regra da Riot, não injetam. |
| Cinza alto | Jogar por streaming/remoto contornando o bloqueio de input (Sunshine/Moonlight/Apollo, USB/IP) | O Vanguard descarta input sintético: https://github.com/RiotVanguard/Vanguard/issues/70 (aberta 24/05/2024; relato de perma em 01/07/2026, sem prova) e https://github.com/ClassicOldSong/Apollo/issues/1471 (23/04/2026). | Cursor trava (bloqueio). Contornar = ToS §7 item 8. Um relato de ban sem prova. Ter o driver de vídeo virtual só instalado: sem caso. |
| Proibido | Macro: uma tecla faz várias ações (G HUB, Razer Synapse, AutoHotkey, teclado/mouse programado, turbo, combo, ward jump, flash+habilidade) | Ban permanente em 2016 por macro de mouse (caso acima, cI41gTAt, 21/01/2016). Suporte Riot 13/09/2016: ações "that couldn't be replicated by a human" não são ok: https://archive.runeterra.net/na/gameplay-balance/fFwejiZM . Community Pact: scripting = "3rd party software (or hardware) to take automated actions". ToS §7 item 11: "automation programs". | Suspensão até permanente ("permanent suspension for consistent, blatant use", Third Party Applications); ban de hardware se marcado como script. Sem caso público recente com prova, mas a regra é explícita. |
| Proibido | Skin changer (R3nzSkin, cslol-manager, LTK Manager, Rose, "Fantome") | Third Party Applications (10/02/2025): "we reserve the right to take action against ... skin hacks". R3nzSkin releases (20/11/2026) cita relatos de ban: https://github.com/hydy100/R3nzSkin/releases/ . Rose README 27/11/2026: parou desde a atualização do Vanguard. LTK issue #1103 (28/11/2026): patcher bloqueado. | O Vanguard quebrou todos até 27/11/2026. Ban de jogador: não comprovado. Erro VAN de software incompatível. |
| Proibido | Scripts, bots, orbwalk/kite automático, desvio automático, cheat por hardware (DMA), spoofer | Retrospectiva Vanguard, 22/08/2024: mais de 175.000 contas banidas; 35.000 scripters em menos de 48 h (08/07/2024). https://www.leagueoflegends.com/en-us/news/dev/dev-vanguard-x-lol-retrospective/ | Permanente + ban de hardware. |
| Proibido | Máquina virtual (VM) | Retrospectiva Vanguard (22/08/2024): medidas anti-VM. Erro VAN 138 por rodar em VM (esports.gg, 22/05/2024). | O jogo não abre (VAN 138). |
| Proibido | Timer de ult inimiga, cooldown de feitiço/habilidade inimiga, aviso de power spike, app que manda ação ("gank agora") | @RiotGamesDevRel 11/03/2025: proíbe timers de ult inimiga a partir de 13/03/2025 ("automatic or manual"). @RiotGamesDevRel 30/08/2025 + notas do patch 25.17 (26/08/2025): cooldown de feitiço/habilidade e power spike proibidos. https://developer.riotgames.com/docs/lol ; https://www.leagueoflegends.com/en-us/news/game-updates/patch-25-17-notes/ | App perde a chave da API. Para jogador: nenhum ban achado, mas é proibido pela política. Alternativa nativa: o jogo mostra feitiços usados no resumo de morte e permite pingar (25.17). |
| Proibido | Ler ou mexer na memória do jogo; injetar DLL | Riot Support, 29/09/2026 (link acima); Drew Levin (Riot), X, 25/11/2026: "anything that accesses the game memory is not allowed". | Bloqueio a partir de 06/10/2026; apps aprovados têm prazo até abril/2027. |

## 3. Critério da Riot (para itens fora da tabela)

Third Party Applications (10/02/2025) proíbe o que dá vantagem mensurável:
1. Expor informação escondida.
2. Agir por você ("botting or scripting").
3. Tirar conclusões por você durante a partida.
4. Alterar o campo de visão (zoom, FoV, alerta global de ult).

Penalidades possíveis (Community Pact): aviso, atraso de fila, restrição de chat, suspensão por tempo, suspensão permanente, ban de hardware. Não existe "três avisos": pode ser permanente na primeira.
Ban de hardware = erro VAN 152; atinge outras contas logadas no mesmo PC por um período. https://support.riotgames.com/en-us/riot/penalties/understanding-hardware-id-hwid-bans (31/05/2026)
Erros VAN que NÃO são ban: VAN RESTRICTION, 9001 (TPM), 9003 (Secure Boot), 9006, INCOMPATIBLE SOFTWARE, 138 (VM).

## 4. Alternativas permitidas para pedidos comuns

| Pedido | Resposta da skill |
|---|---|
| "Macro para Q + maestria" | Bind sobreposto do jogo: `evtChampMasteryDisplay=[Ctrl][6],[q]`. Mesma tecla, sem programa externo. Avisar sobre spam. |
| "Macro de combo / ward jump numa tecla" | Recusar. Sugerir pôr as teclas perto (trinket em botão lateral) e treinar no Practice Tool. |
| "Limitar FPS pelo RTSS" | Limite do próprio jogo (`FrameCapType`) ou limitador do driver de vídeo. |
| "Aumentar a visão / resolução maior" | Recusar. Usar só resoluções do menu. |
| "Skin de graça" | Recusar. Não há alternativa. |
| "Timer de flash do inimigo" | Recusar app. Nativo: pingar o feitiço usado; ligar "Mostrar horário no chat" e anotar pelo chat. |
| "Filtro de cor" | Opções de acessibilidade do jogo (cor, gama, brilho, contraste, modo daltônico) ou filtro do driver de vídeo. ReShade: recusar. |
| "Desligar o Vanguard para ganhar FPS" | Recusar. Sem o Vanguard o jogo não abre; desligar VBS/HVCI pode bloquear o jogo. |

## 5. Lacunas (não esconder do usuário)
- Não há texto atual da Riot (2025–2026) sobre binds sobrepostos dentro do input.ini. A regra "uma tecla, uma ação" citada pela comunidade vem de 2015–2019 e fala de macro externa.
- Nenhum ban comprovado de jogador por skin changer, ReShade, Process Lasso ou RTSS depois do Vanguard: só bloqueios técnicos e boatos.
- RTSS: o sintoma está confirmado (data e DLL), mas a página oficial da Riot não foi achada.
