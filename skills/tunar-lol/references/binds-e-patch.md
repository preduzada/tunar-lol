# Binds (input.ini / PersistedSettings.json) e mudanças por patch

Referência para IA. Data de referência: 11/12/2026, patch 26.24. Fontes: wiki LoL "Controls and Hotkeys" (sintaxe atualizada em 02/12/2024), notas de patch oficiais 25.17 a 26.24, Riot Support Hotkeys FAQ (21/04/2026).
Esquema assumido: clique-para-mover (Point & Click). WASD tem padrões próprios (seção `[WASD]`).
"(não confirmado)" = nome ou padrão inferido. Antes de escrever, conferir o nome do evento no arquivo do usuário.

## 1. Sintaxe

| Regra | Exemplo |
|---|---|
| `evento=[tecla]` | `evtCastSpell1=[q]` |
| Modificador antes da tecla | `[Shift][q]`, `[Ctrl][6]`, `[Alt][Shift][1]` (ordem dos modificadores não importa) |
| Lado do modificador | `[L Shift]`, `[R Ctrl]`; `[Alt]` = os dois |
| Botões do mouse | `[Button 1]` esquerdo, `[Button 2]` direito, `[Button 3]` meio, `[Button 4]`/`[Button 5]` laterais |
| Várias teclas no mesmo evento | separar por vírgula: `evtUseItem7=[b],[Button 4]`. Mais de 2 é aceito, embora o menu mostre só 2. |
| Sem bind | `[<Unbound>]`, `null` ou vazio (`evtX=`) |
| Maiúsculas e espaços | ignorados |
| Teclas com nome | `[Space]`, `[Tab]`, `[Return]`, `[Esc]`, `[F1]`, `[Semicolon]`, `[Backslash]`, `[/]`, `` [`] ``. Nome desconhecido: bindar no jogo e ler o arquivo. |
| Windows | `[L Win]` / `[R Win]`; não existe `[Win]` |
| Tecla inválida | vira sem bind |
| Seção certa | o evento só vale na seção onde ele mora (`[GameEvents]`, `[HUDEvents]`...). Seção errada = ignorado. |
| Duplicata na mesma seção | pode anular as duas. Nunca escrever a mesma chave duas vezes. |
| No JSON | o valor é string: `{"name":"evtCastSpell1","value":"[q]"}` |

Teclas reservadas (Riot Hotkeys FAQ): Esc, CapsLock, Enter, F9 (liga/desliga câmera pela borda), F12 (print). Desde 26.8, qualquer tecla pode ser bindada pelo menu exceto Delete e Esc.

## 2. Modos de cast

| Modo | Comportamento | Onde se configura |
|---|---|---|
| Normal | Aperta a tecla, aparece o indicador, clica para lançar. | `[Quickbinds]` valor `0` |
| Rápido (quick cast) | Lança na hora, no cursor. Sem indicador. | `[Quickbinds]` valor `1` |
| Rápido com indicador | Segura: mostra indicador. Solta: lança. Dá para cancelar. Atrasa um pouco. | Opção "Substituir lançamento rápido por lançamento rápido com indicador" (vale para tudo que está em rápido). Chave provável: `SmartCastOnKeyRelease` no game.cfg, seção `[HUD]` (não confirmado). |
| Autolançamento (self cast) | Se não houver alvo válido, lança em você. Variantes: normal+auto, rápido+auto, rápido+auto com indicador. | Eventos `evtSelfCast*` e `evtSmartPlusSelfCast*` |

- `[Quickbinds]`: uma linha por slot com sufixo `smart`. Exemplo confirmado: `evtCastRoleBoundsmart=1`. Para habilidades e itens o padrão do nome é o mesmo (`evtCastSpell1smart`, `evtUseItem1smart`...) (não confirmado; ler no arquivo).
- Sempre rápido, não dá para mudar: Flash, Vayne Q, Yasuo Q, Riven Q/E, Fizz Q/E, Ahri R, entre outras (lista da wiki, incompleta).
- Padrão histórico do jogo: Shift + tecla = lançamento rápido dedicado; Alt + tecla = autolançamento.
- Para cada slot existem eventos por modo, que ignoram o `[Quickbinds]`:

| Sufixo do evento | Modo |
|---|---|
| `evtCast<X>` | principal (segue o `[Quickbinds]`) |
| `evtNormalCast<X>` | sempre normal |
| `evtSmartCast<X>` | sempre rápido (padrão: Shift + tecla) |
| `evtSmartCastWithIndicator<X>` | sempre rápido com indicador |
| `evtSelfCast<X>` | autolançamento (padrão: Alt + tecla) |
| `evtSmartPlusSelfCast<X>` / `evtSmartPlusSelfCastWithIndicator<X>` | rápido + auto |

`<X>` = `Spell1..4` (Q W E R), `AvatarSpell1..2` (D F), `Item1..6`, `RoleBound` (slot de rota). Itens usam `evtUseItemN` como principal. Confirmados em arquivo real: `evtCastRoleBound`, `evtNormalCastRoleBound`, `evtSmartCastRoleBound`, `evtSelfCastRoleBound`, `evtSmartCastWithIndicatorRoleBound`, `evtSmartCastItem3`, `evtSelfCastItem3`, `evtNormalCastItem5`. Demais combinações: seguir o padrão e conferir no arquivo.

Pedido comum "quero quick cast mas ver onde cai o ward": quick cast com indicador só no trinket e no slot de rota (recomendação Skill Capped 2026; Varry 25/09/2025).

## 3. Eventos mais usados (padrão do jogo, clique-para-mover)

| Evento | O que faz | Padrão |
|---|---|---|
| `evtCastSpell1` .. `evtCastSpell4` | Habilidades Q, W, E, R | `[q]` `[w]` `[e]` `[r]` |
| `evtSmartCastSpell1..4` | Q–R sempre rápido | `[Shift][q]`... |
| `evtSelfCastSpell1..4` | Q–R em si mesmo | `[Alt][q]`... |
| `evtCastAvatarSpell1` / `2` | Feitiços de invocador D / F | `[d]` / `[f]` |
| `evtLevelSpell1..4` (não confirmado) | Subir habilidade | `[Ctrl][q]`... |
| `evtUseItem1..6` | Itens dos slots 1–6 | `[1]` `[2]` `[3]` `[5]` `[6]` `[7]` |
| `evtUseVisionItem` | Trinket (sentinela) | `[4]` |
| `evtUseItem7` | Recall | `[b]` (tem padrão escondido: se apagar a linha, B continua dando recall) |
| `evtCastRoleBound` | Slot de missão de rota (26.1+). Suporte: Sentinela de Controle começa aqui (26.3). | `[v]` |
| `evtSmartCastRoleBound` / `evtSelfCastRoleBound` | Slot de rota rápido / em si | `[Shift][v]` / `[Alt][v]` |
| `evtPlayerMoveClick` | Andar | `[Button 2]` (obrigatório desde 26.9) |
| `evtPlayerSelectClick` | Selecionar / confirmar | `[Button 1],[Shift][Button 1]` (pode não aparecer no arquivo) |
| `evtPlayerAttackMove` | Ataque-mover (tecla) | `[a]` |
| `evtPlayerAttackMoveClick` | Ataque-mover com clique | `[Shift][Button 2]` |
| `evtPlayerStopPosition` / `evtPlayerHoldPosition` | Parar / segurar posição | `[s]` / `[j]` (wiki Click_to_Move, 03/06/2026) |
| `evtChampionOnly` | Mirar só campeões (segurar ou alternar, conforme opção) | `` [`] `` |
| `evtCameraLockToggle` | Travar/destravar câmera | `[y]` |
| `evtCameraSnap` | Centralizar no campeão (segurar = seguir) | `[Space]` |
| `evtSelectSelf` / `evtSelectAlly1..5` | Câmera em você / aliados na ordem do placar; também alvo de feitiço (não confirmado em 2026) | `[F1]` / `[F2]`–`[F6]` (wiki Click_to_Move, 03/06/2026) |
| `evntPlayerPingCursor` | Ping de alerta (roda) | `[g]` |
| `evntPlayerPing` | Ping rápido | `[Alt][Button 1]` |
| `evntPlayerPingDanger` | Ping de cuidado rápido | `[Ctrl][Button 1]` |
| `evtPlayerPingAreaIsWarded` | Ping "Visão inimiga" rápido (nome mantido em 26.x) | `[h]` (wiki Click_to_Move, 03/06/2026). Versão com clique: `evtPlayerCursorPingAreaIsWarded`, sem tecla |
| `evtPlayerPingVisionNeeded` | Ping "Precisa de visão" | sem tecla |
| `evtPlayerPingMIA` / `evtPlayerPingOMW` | Inimigo sumiu / A caminho | sem tecla |
| `evtChampMasteryDisplay` | Emote de maestria | `[Ctrl][6]` |
| `evtRadialEmoteInstantOpen` | Roda de emotes | `[t]` |
| `evtRadialEmotePlaySlot0..8` | Emote do slot N da roda | sem tecla (a wiki chama `evtEmotePlaySlot`; o cliente 26.x grava `evtRadialEmotePlaySlot`) |
| Piada, provocação, dança, risada, alternar | Emotes clássicos | `[Ctrl][1]`..`[Ctrl][5]` |
| `evtShowScoreBoard` / `evtHoldShowScoreBoard` | Placar (alternar / segurar; o segundo fica em `[HUDEvents]` desde 26.6) | `[o]` / `[Tab]` |
| `evtToggleFPSAndLatency` | Mostrar FPS e ping | `[Ctrl][f]` |
| `evtToggleDeathRecapShowcase` | Resumo de morte | `[n]` |
| `evtPushToTalkTeam` | Falar na voz da equipe (26.23/26.24) | `[c]` |
| `evtShowCharacterMenu` | Informações do personagem | `[z]` (era `[c]` antes de 26.23/26.24) |
| `evtChatHistory` | Histórico do chat | `[Ctrl][z]` (era `[z]`) |
| `evtOpenChat` / `evtOpenChatAll` | Abrir chat / chat geral (só por arquivo) | `[Return]` / `[Shift][Return]` (WASD: `[Ctrl][Return]` desde 26.10) |
| `evtSysMenu` / `evtBackToGame` | Menu / fechar janelas | `[Esc]` |
| `evntToggleFullscreen` | Alterna tela cheia e janela | `[Alt][Return]` |

Padrões que não estão nesta tabela: bindar no jogo e ler o arquivo, ou consultar a página "Controls and Hotkeys/Click to Move" da wiki.

## 4. Truques que só existem por arquivo

| Truque | Como | Cuidado |
|---|---|---|
| Mais de 2 teclas por evento | `evtPlayerPingMIA=[u],[Button 4],[Alt][p]` | Menu mostra só 2. Mexer no menu depois pode apagar as extras. |
| Uma tecla em dois eventos (sobreposição) | Mesma tecla em dois eventos: os dois disparam. | Alguns eventos têm prioridade interna e o jogo recusa a combinação (wiki). Testar no Practice Tool. Só com no máximo UMA ação de jogo na tecla (a outra: emote, maestria, ping, câmera, Apenas campeões). Duas ações de jogo = cinza alto (risco-de-ban.md). |
| Maestria junto com feitiço | `evtChampMasteryDisplay=[Ctrl][6],[r]` (R lança a ult E mostra a maestria) | Permitido. Spam de emote pode ser reportado. Ver risco-de-ban.md. |
| Emote da roda junto com feitiço | `evtRadialEmotePlaySlot0=[r]` | Idem. Recomendar no máximo 1 tecla, não Q/W/E todas. |
| Zoom da roda | `[MouseSettings]` `RollerButtonSpeed=<n>`; 0 desliga zoom | Só se adicionada à mão. |
| Abrir chat geral direto | `evtOpenChatAll=[...]` | — |
| Remapear modificador | `[ModifierEvents]` `evtShiftL`, `evtCtrlL`, `evtAltL`... | Relato de que parou de funcionar desde 26.17 (reddit, 12/11/2026, fonte única). Não prometer. |
| Item no inventário com a loja aberta | `[ShopEvents]` `evtShopSelectInventory1..7` | — |
| Desligar câmera pela borda | game.cfg `[HUD]` `MapScrollSpeed=-0.1667` | Para quem arrasta a câmera com o botão do meio. Verificar. |
| Ver alcance de ataque quase sempre | `[Button 2]` em `evtPlayerMoveClick` E `evtPlayerAttackMove` | Sem garantia (wiki). |

Armadilhas:
- Opção "Associar ataque-mover ao clique esquerdo" reescreve na hora `evtPlayerMoveClick`, `evtPlayerSelectClick`, `evtPlayerAttackMoveClick`, `evntHudMoveableSelect`, `evtOnUIMouse1`. Deixar desligada se o usuário tem binds de mouse personalizados.
- `evtOnUIMouse1` / `evtOnUIMouse2` errados podem impedir fechar o jogo (só pelo Gerenciador de Tarefas). A skill NUNCA mexe nesses dois.
- Eventos com padrão escondido (`evtUseItem7`, `evtHoldShowScoreBoard`, `evntToggleHudMoveable`): apagar a linha NÃO tira o bind. Para tirar, escrever `[<Unbound>]`.
- Antes de pôr uma tecla nova, listar todos os eventos que já usam essa tecla (`lolcfg.mjs ler` mostra conflitos). Avisar o usuário de cada sobreposição.
- Dois eventos "de ação" na mesma tecla (ex.: item ativo + slot de rota no `[Button 3]`, ward + habilidade, Flash + habilidade) soltam os dois: funciona como combo numa tecla. Cinza alto em risco-de-ban.md: recusar e oferecer teclas separadas. Ao achar isso no arquivo do usuário, avisar.
- Mudança de bind só vale ao relançar o jogo. Testar sempre no Practice Tool.

## 5. Mudanças de bind por patch (14.21 → 26.24)

| Patch (data) | Mudança | Evento / efeito no arquivo |
|---|---|---|
| 14.21 – 25.16 | Nenhuma mudança de tecla padrão encontrada. | — |
| 25.17 (26/08/2025) | Resumo de morte vai para o lado da tela; dá para pingar feitiço/ult usados pelo inimigo. Riot restringe apps de timer de cooldown. | `evtToggleDeathRecapShowcase` (já existia) |
| 25.20 (07/10/2025) | Aba nova "Câmera": "Modo de câmera padrão" (livre/travada), zoom na roda, modo de trava, velocidades. | game.cfg `CameraMode`, `CameraZoomOnMouseScroll` |
| 25.24 (02/12/2025) | WASD como 2º esquema; Câmera Dinâmica e Explorar à Frente (Scout Ahead, botão do meio) só no WASD; botão 1 do mouse bindável pelo menu. | input.ini `[WASD]`; game.cfg `CameraModeWASD`, `DynamicCamera*`, `CameraOffsetScale` |
| 26.1 (07/01/2026) | Slot de Missão de Rota, padrão V. | `evtCastRoleBound=[v]` e variantes (`evtSmartCastRoleBound=[Shift][v]`, `evtSelfCastRoleBound=[Alt][v]`) |
| 26.2 (21/01/2026) | Slot de rota aceita duplo bind; aparece no menu de atalhos do cliente. | duas teclas por vírgula |
| 26.3 (03/02/2026) | Suporte começa com a Sentinela de Controle no slot de rota. WASD: direção do Flash para todos os avanços. | `evtCastRoleBound` |
| 26.6 | Reorganização: `evtHoldShowScoreBoard` foi para `[HUDEvents]`. | só a seção |
| 26.7 (31/03/2026) | Opção "Aprender feitiço ao lançar": com ponto livre, a tecla da habilidade não aprendida a aprende (não lança junto). | game.cfg `LearnSpellOnCast` |
| 26.8 (14/04/2026) | Binds por campeão (quase todos, inclusive modo de cast). Só configura DENTRO do jogo (Practice Tool). | Onde é salvo: não confirmado. Com o JSON travado, pode não salvar. |
| 26.9 (28/04/2026) | Alguns binds viram obrigatórios (mover, atacar, selecionar); menu não fecha sem eles. WASD liberado na ranqueada. | `evtPlayerMoveClick` não pode ficar vazio |
| 26.10 (13/05/2026) | WASD: chat geral passa de Shift+Enter para Ctrl+Enter. | `evtOpenChatAll` (só WASD) |
| 26.23 (17/11/2026, NA/OCE) / 26.24 (08/12/2026; BR ativo em 09/12/2026) | Voz da equipe só com push-to-talk em C. Informações do personagem C→Z. Histórico do chat Z→Ctrl+Z. Binds já trocadas à mão não são sobrescritas. Voz liberada por região: NA/OCE (26.23), KR/BR/LAN/LAS (26.24); EUW/EUNE depois. | `evtPushToTalkTeam=[c]`, `evtShowCharacterMenu=[z]`, `evtChatHistory=[Ctrl][z]` |

Sem mudança: `evtPlayerPingAreaIsWarded` continua sendo o ping de Visão Inimiga (não foi renomeado). Roda de pings, emotes, placar, trinket 4, itens 1-2-3-5-6-7 e recall B iguais.

Regras de conflito pós-26.24 (checar sempre):
- Usuário com config antiga: pode ter `evtShowCharacterMenu=[c]` e `evtPushToTalkTeam=[<Unbound>]`. Se pôr PTT em C sem tirar a Info, o C faz as duas coisas.
- Info em Z colide com `evtChatHistory=[z]` antigo.
- PTT do jogo em C pode colidir com o push-to-talk do Discord do usuário (relato reddit 27/11/2026). Perguntar qual tecla o Discord usa.
- Voz: só fala com Honra 3+; abaixo disso só ouve (Riot Honor Guide, 31/05/2026). Precisa aceitar o contrato de comunicação na aba Voz.
- Slot de rota em V colide com qualquer bind antigo em V (ex.: ping de perigo do cursor em configs antigas).

## 6. Como aplicar um bind

1. Ler binds atuais (`lolcfg.mjs ler`): eventos do JSON e do ini, diferenças, conflitos.
2. Montar o plano com nomes de evento que EXISTEM no arquivo do usuário. Se o evento não existe: só criar se estiver documentado aqui ou na wiki.
3. Simular (sem `--confirmar`), mostrar o diff ao usuário em linguagem simples.
4. Com OK: aplicar (`--confirmar`), travar JSON, reler.
5. Pedir teste no Practice Tool. Se algo não disparar: provável prioridade interna ou nome errado; restaurar backup.
