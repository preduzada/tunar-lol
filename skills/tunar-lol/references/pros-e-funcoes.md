# Configs de pro, por que existem e pacotes por rota/estilo

Leitor: o Claude que configura o LoL de um jogador. Data base: 11/12/2026, patch 26.24.
Use este arquivo na Etapa 3 (modo de cast) e sempre que o usuário pedir "config de pro".
Risco de cada item: confira `risco-de-ban.md`. Sintaxe de bind e nome exato de evento: `binds-e-patch.md`.

Legenda de confiança usada aqui:
- **[F]** fato com fonte e data.
- **[C]** opinião de coach/criador de guia (fundamentada, mas não é palavra do pro).
- **[R]** raciocínio, não declarado pelo pro. Use como hipótese, nunca como "o pro faz por isso".
- **(não confirmado)** sem prova suficiente; avise o usuário.

---

## 1. O que dá para confiar das configs de pro

### 1.1 Regra de confiança

| Dado | Confiável? | Por quê |
|---|---|---|
| DPI do mouse | Sim, como ordem de grandeza | prosettings.net / esportsettings / proaiming citam stream ou clipe; muda quando o pro troca de mouse [F] |
| "Velocidade do mouse" e "Velocidade da câmera" no jogo (0–100) | Sim, como ordem de grandeza | mesma origem; sites divergem entre si (ver Faker abaixo) [F] |
| Resolução | Sim | ~95–99% em 1920x1080 em todas as bases [F] |
| Mouse/monitor | Sim, mas irrelevante para config | hardware |
| Teclas (binds) em specs.gg, prosbind, setups.gg | **NÃO** | mostram binds idênticos para Faker, Chovy, Caps, Keria, Mikyx etc. (QWER, DF, 1–6, trinket 4, ping G, loja P, mesma placa de vídeo e brilho). É o modelo do PC de torneio, não escolha pessoal [F, verificado em 12/2026] |
| Gráficos (sombras, qualidade, FPS 240) | **NÃO** para solo queue | no palco o PC e o monitor são fornecidos e fixos (regulamento WCE 2023/2024: "players use exclusively WCE-provided PC and monitor") [F]; o que aparece reflete o PC de evento [R] |
| Câmera travada/livre, quick cast, HUD, minimapa de pro específico | **NÃO** há fonte primária em 2025–2026 | lacuna real; só observação de vídeo por fã [F quanto à lacuna] |
| goatsetting.com | **Descartar** | se declara "referência editorial" com valores ajustados e erra função de jogador [F] |

Regra de uso: copie a **lógica** (quick cast + tecla de alcance, câmera livre, ataque-mover no cursor). **Nunca** copie DPI/sensibilidade como número final: no LoL não existe eDPI (o slider não é multiplicador linear), e o valor depende de mouse, mousepad, tamanho da tela e costume [F: proaiming 2026-09-28; prosettings].

### 1.2 Tabela de pros por rota (valores públicos)

Formato: DPI / velocidade do mouse no jogo / velocidade da câmera. "—" = não publicado.

| Rota | Pro (time 2026) | DPI / mouse / câmera | Observação | Fonte + data |
|---|---|---|---|---|
| Top | Zeus (HLE) | 800 / 55 / 50 | goatsetting diz 1600, descartado | prosettings.net, proaiming (2026) |
| Top | BrokenBlade (G2) | 2400 / 40 / 40 | DPI alto, slider baixo: compensa | proaiming, 2026-09-28 |
| Top | Bin (BLG) | 1600 / 50 / 50 | tudo no padrão | proaiming, 2026-11-11 |
| Top | Kiin (Gen.G) | — | só o mouse é público | proaiming, 2026-11-11 |
| Jungle | Oner (T1) | 800 / 65 / 65 | câmera rápida; bate com conselho "jungle = câmera mais rápida" | esportsettings (sem data visível, 2026) |
| Jungle | Lucid (DK) | 800 / 50 / 58 | câmera um pouco acima do mouse | proaiming, 2026-09-28 |
| Jungle | Yike (KC) | 700 / 45 / 29 | câmera mais lenta da base: prova de que não há regra | proaiming, 2026-09-28 |
| Jungle | Canyon (Gen.G) | — | não publicado | proaiming, 2026-11-11 |
| Mid | Faker (T1) | 1600–1800 / 65 / 65 | sites divergem: prosettings.net 1600/65/65 (23/02/2026); proaiming 1800/65/65 (09/2026); specs.gg 1800/80/50 | ver ao lado |
| Mid | Chovy (Gen.G) | 1600–1750 / 50 / 50 | mudou de valor entre fontes | prosettings.net, proaiming 2026-11 |
| Mid | Caps (G2) | 3200 / 50 / 50 | DPI muito alto com slider padrão | prosettings.net, 2026 |
| Mid | Zeka (HLE) | 650 / 30 / 50 | mouse lento, câmera padrão | prosettings.net, proaiming 2026 |
| Mid | Rookie (IG) | 16000 / 15 / 15 | extremo isolado; não usar como modelo | proaiming, 2026-09-28 |
| ADC | Gumayusi (HLE) | 900 / 30 / 30 | mouse e câmera lentos | prosettings.net, upd. 15/07/2026 |
| ADC | Ruler (Gen.G) | 1600/50/50 ou 2100/45/50 | fontes divergem (esportsettings x proaiming) | proaiming 2026-11-11; esportsettings |
| ADC | Viper (BLG) | 1200 / 50 / 50 | padrão | prosettings.net, proaiming 2026-11 |
| ADC | Hans Sama (G2) | 1400 / 55 / 60 | atualizado por clipe de stream (03/09/2024) | prosettings.net |
| Sup | Keria (T1) | 800 / 40 / 40 | outra fonte (bo3.gg, 01/2025, mouse antigo) diz 1600/40/50 | prosettings.net, upd. 27/07/2026 |
| Sup | Mikyx | 1600 / 50 / 50 | — | prosettings.gg / specs.gg 12/2026 |
| Sup | BeryL (DK) | 800 / 50 / 50 | — | prosettings.net, 2026 |
| Sup | Busio (KC) | 1200 / 50 / 67 | prosettings.net mostra "DPI 50" (provável erro) | specs.gg 10/2026; prosettings.net 29/07/2026 |
| Sup | JoJo (FURIA, CBLOL) | 850 / 55 / 67, resolução 1680x1050 | única resolução fora de 1080p achada; motivo desconhecido | prosettings.net, upd. 20/01/2026 |

### 1.3 Padrões que valem (agregado, ~100–170 pros)
- Mediana: mouse 50, câmera 50, DPI 1600 (800–1600 é o grosso). ~87% usam o mesmo número para mouse e câmera [F: base de 167 pros citada por turbosmurfs 27/10/2026 e lol-coaching 23/08/2026].
- Mouse no jogo vai de 25–30 (Gumayusi, Zeka, Canna) a 60–65 (Faker, Oner). Câmera de 29 a 67 [F].
- Não há padrão por rota nos números. Única tendência fraca: jungle e alguns supports com câmera ≥ 55 [R a partir da tabela; coaches recomendam o mesmo, ver 2.6].
- Aceleração do mouse do Windows desligada: "quase todos os pros" segundo Skill Capped (2026-01-23) [C, sem estudo].

---

## 2. Por que pros configuram assim

Os pros quase nunca explicam as próprias configs. Os motivos abaixo vêm de coaches/criadores ou da wiki. Nenhum suporte pro explicou publicamente sua config (lacuna verificada em 12/2026).

### 2.1 Quick cast em tudo + Shift para ver alcance
- Quick cast = habilidade sai ao apertar ("key-down"). Quick cast com indicador = sai ao **soltar** ("key-release") [F: wiki Controls and Hotkeys].
- Skill Capped (2026-01-23) [C]: quick cast em tudo; normal cast em `Shift`+tecla para os casos de alcance (R máximo da Lux, portal do Bardo). Motivo: "com indicador" sempre tem um pequeno atraso, mesmo tocando rápido.
- Varry (jogador competitivo, vídeo 2025-09-25) [C]: quick cast em 99% dos casos; `Shift`+tecla mostra alcance; level-up em `Ctrl`+tecla.
- lol-coaching (2026-08-23) e turbosmurfs (2026-10-27) [C]: a variante "quick cast com indicador em `Shift`+tecla" também é aceita. Ambas resolvem o mesmo problema.
- lol-coaching [C]: quick cast tira 1 clique por habilidade; num combo de 5 habilidades, ~1/3 de segundo.
- Echo Fox (2018, velho) [F]: suporte de quick cast em tudo; ADC/jungle/top com quick cast seletivo. Citação útil: config "combina estilo, preferência e campeão; não há tamanho único".

### 2.2 Indicador em skillshot longo, ward e TP
- Ward/trinket em "quick cast com indicador": mostra raio, se o ponto está no mato (cursor fica verde) e onde cai na parede [C: Skill Capped 2026; Dignitas 2021].
- Repetir no slot de Missão de Rota (Control Ward do suporte; teleporte do top) [C: Skill Capped 2026]. Evento: `evtSmartCastWithIndicatorRoleBound` [F: wiki Click_to_Move, 2026-06-03].
- Mid/top: skillshots longos decidem a rota → indicador em `Shift` importa mais aqui [C: lol-coaching 2026].

### 2.3 Ataque-mover (attack move) e "no cursor"
- Problema: botão direito é atacar E andar. Errou o clique por pouco → anda para dentro do inimigo [C: Skill Capped 2026; Dignitas 2022-03-29].
- `A` + clique esquerdo = sempre ataque. Sem "Ataque-mover no cursor" ele pega o alvo mais perto do **campeão**; com a opção ligada (`EnableTargetedAttackMove=1`), pega o mais perto do **cursor** [C: Skill Capped, Dignitas; Xpecial: "a opção que salvou o attack move"].
- "Mostrar alcance de ataque" (`ShowAttackRadius=1`): círculo ao apertar `A`; Skill Capped diz que "todo pro usa" [C, sem prova].
- "Player Attack Move Click" numa tecla (`A`, botão lateral, `Espaço` ou clique esquerdo): ataque sem o clique extra; perde o círculo de alcance [C: Skill Capped 2026; Dignitas 2022].
- Por que muitos pros ainda usam o `A`+clique lento: ver o alcance o tempo todo [C: Xpecial].
- Pegadinha: "Apenas campeões" NÃO vale para ataque-mover. Em mergulho de torre, ataque-mover pode bater na torre [C: Skill Capped 2026; lol-coaching 2026; Xpecial].
- Pegadinha: marcar "Vincular ataque-mover ao clique esquerdo" reescreve os binds de mover/selecionar/ataque-mover sem aviso [F: wiki]. Contra do clique esquerdo: atrapalha clicar em campeão/ward para ver status [C: coach Skill Capped].

### 2.4 Auto-ataque automático desligado
- `AutoAcquireTarget=0`. Motivo: o campeão parado ataca sozinho o que chegar perto — empurra onda que você queria congelar, rouba last hit, e já fez pro morrer enraizado sob torre (clipe do Mikyx citado pela Skill Capped) [C: Skill Capped 2026; lol-coaching 2026].
- Todos os pros listados no specs.gg aparecem com auto-ataque off [F, mas pode ser template de palco].

### 2.5 "Apenas campeões" (Target Champions Only)
- Segurando a tecla, o cursor só pega campeão → não clica em minion, ward, torre [C: turbosmurfs 2026; Dignitas].
- Lugar: botão lateral do mouse ou `~`/`'` (padrão). Varry usa `T` [C] (`T` abre a roda de emotes por padrão: mover a roda antes).
- Segurar x alternar (`TargetChampionsOnlyAsToggle`): alternar ajuda suporte com escudo de relíquia (Dignitas 2021); alternar esquecido ligado impede atacar outra coisa (keymap.io 2026-10-16). Para quem tem TDAH/esquece estado: **segurar** [R].
- Não afeta ataque-mover (ver 2.3).

### 2.6 Câmera
- Coaches 2026 [C: Skill Capped, lol-coaching, turbosmurfs]: câmera livre + `Espaço` para centralizar (segurar acompanha); "Câmera suave" ligada; "Destacar campeão ao centralizar" ligado; "Mover câmera ao reviver" **desligado** (mirar ult global/TP enquanto morto).
- Modo de trava (quando travada/ao centralizar): Per-Side Offset (Skill Capped; Faker segundo prosettings.gg [F fraco]) x Fixed Offset (Varry; Mikyx segundo prosettings.gg) x Semi-Locked. Nenhum é "o certo".
- Pros de alto nível: nenhum declara "sempre travada". Observação de vídeo por terceiros: alternam travar/soltar conforme o momento [F fraco]. Doublelift (2020) travava e chamou de mau hábito [F].
- Transição sugerida para quem joga travado (lol-coaching 2026) [C]: Semi-Locked → Fixed Offset → Per-Side → livre. Dar ~20 partidas antes de julgar.
- Câmera Dinâmica (veio com WASD): segue o cursor mantendo o campeão na tela; "Olhar à frente" no botão do meio. Meio-termo para quem não aguenta câmera livre [C: Skill Capped 2026].
- Velocidade da câmera: 40–60 em passos de 5, perto da velocidade do mouse [C: lol-coaching]. Varry acha 50 lento e usa ~61 [C]. Jungle: 55–65 [C: lol-coaching].

### 2.7 Binds de item, trinket e F1–F5
- Itens em 1, 2, 3 + botões do mouse; trinket fora do `4` (para `T` ou botão lateral) porque "ward que você não pôs porque a tecla era ruim não existiu" [C: lol-coaching 2026; Skill Capped 2026].
- F1–F5 para olhar aliados: segurar acompanha o aliado [F: wiki]. Varry tira o "Selecionar a si mesmo" e põe aliados em F1–F4 [C]. Para quem casta em aliado via F-tecla (suporte), manter F1 = você [R].
- Jungle: usar F2–F5 para ver a onda de uma rota sem tirar a câmera do clear [C: lol-coaching].

### 2.8 Pings
- Mais importantes (Skill Capped 2026) [C]: "Inimigo sumiu" (`evtPlayerPingMIA`) e "A caminho" (`evtPlayerPingOMW`) em teclas próprias.
- Suporte: "Visão inimiga / área vigiada" (`evtPlayerPingAreaIsWarded`, padrão `H` pela wiki) — Dignitas 2021: "support main não devia jogar sem isso"; Varry usa no botão lateral [C].
- Roda de ping: segurar `G`/`V`/`Alt`/`Ctrl` + clique e arrastar (8 pings) [F: wiki/loltheory 2026-11-19].
- Mudança 26.x: o slot de Missão de Rota usa `V` por padrão; quem usava `V` para "Cuidado" precisa escolher [C: Skill Capped 2026].

---

## 3. Pacotes alternativos por rota e por estilo

Como usar: escolha UM pacote de rota + no máximo UM modificador de estilo. Mostre ao usuário só as linhas que mudam algo no arquivo dele (o `ler` do script diz o que já está igual). Valores de câmera/minimapa são pontos de partida para testar, não verdades.

### 3.0 Base comum (vale para todas as rotas)
| Item | Valor | Onde |
|---|---|---|
| Habilidades/feitiços | quick cast | quickbind UI |
| Ver alcance | normal cast em `Shift`+tecla (ou quick cast com indicador em `Shift`+tecla) | Atalhos > Habilidades |
| Self-cast | `Alt`+tecla (padrão) | Atalhos |
| Subir habilidade | `Ctrl`+tecla | Atalhos |
| Auto-ataque automático | desligado | `AutoAcquireTarget=0` |
| Ataque-mover no cursor + mostrar alcance | ligado | `EnableTargetedAttackMove=1`, `ShowAttackRadius=1` |
| Mover câmera ao reviver | desligado | `SnapCameraOnRespawn=0` |
| Trinket | quick cast com indicador | Atalhos > Itens |
| Emotes inimigos | ocultar (opcional) | `HideEnemySummonerEmotes=1` |

### 3.1 Top
- Muda: indicador (ou normal cast em `Shift`) em habilidades de alcance longo; slot de Missão de Rota (teleporte do top) com tecla própria confortável e versão com indicador [C: Skill Capped 2026]; "Mover câmera ao reviver" off é obrigatório para TP de flanco; Per-Side Offset ajuda a ver a rota para onde empurra [C: lol-coaching].
- Minimapa: 60–70 para começar [C: tapin.gg 09/2026].
- Campeões de cancelamento de animação (Riven): Q e E da Riven são sempre quick cast, não dá para mudar [F: wiki]. Não há nada de config para "melhorar" o cancelamento além de ter mover/ataque-mover confortáveis (não confirmado).
- Não usar: quick cast com indicador global se o jogador joga lutadores de combo rápido (atraso ao soltar) [R a partir de Skill Capped].

### 3.2 Jungle
- Muda: velocidade da câmera 55–65; timers de todos os camps (`MinimapEnableAllTimers=1`); minimapa o maior tolerável (65–80); F2–F5 para ver rotas [C: lol-coaching 2026; tapin 2026].
- Golpear (Smite): é feitiço de invocador, sai em quick cast em `D` ou `F`. Não troque `D`/`F` de lugar entre si sem querer: quem mexe nos dois binds ao mesmo tempo pode inverter os feitiços no jogo [C: OP.GG talk 2026-05-28].
- Lee Sin / ward hop: trinket em quick cast puro numa tecla e quick cast com indicador em outra (ex.: indicador no `4`, puro no botão lateral) [C: OP.GG talk 2026-05-28]. Alternativa: ligar "Lançar a habilidade pressionada ao pressionar outra" + ward com indicador: segura a ward e aperta `W` [C: OP.GG talk 2024-11-09]. Prefira fazer isso no **perfil do campeão** (patch 26.8) para não afetar o resto.
- Campeões de forma (Elise, Nidalee, Jayce): perfil por campeão do 26.8 é o lugar certo [C: lol-coaching 2026; F: notas 26.8, 2026-04-14 — só dentro do jogo/Prática].
- Não usar: câmera > 70 se o jogador reclama de "perder o campeão"; minimapa > 80 se clica no mapa sem querer — nesse caso desligue "Permitir movimento pelo minimapa".

### 3.3 Mid
- Muda: `Shift`+tecla com indicador/normal para skillshot longo (Lux R, Xerath, Jhin R no ADC) [C: Skill Capped; lol-coaching]; "Limitar alvo do cast ao alcance máximo" (`ClampCastTargetLocationWithinMaxRange=1`) para quem usa skills de chão (Viktor, Lux E/R) — testar por campeão, ruim em Annie R [C: playhub 2026-02-23].
- Minimapa: 60–70 [C: tapin].
- Assassinos com combo (Akali, LeBlanc): quick cast puro; "Lançar a habilidade pressionada ao pressionar outra" só se o jogador entender o efeito (encadeia combos) [F: wiki Settings; R aplicação].
- Não usar: clamp cast global sem testar (muda o comportamento de todas as habilidades de chão).

### 3.4 ADC
- Muda: "Player Attack Move Click" numa tecla alcançável durante o kite (`A`, botão lateral ou clique esquerdo) + Ataque-mover no cursor [C: lol-coaching; Skill Capped; Dignitas]; "Apenas campeões" no botão lateral; mostrar alcance ligado; câmera um pouco mais lenta (luta em área pequena) [C: lol-coaching]; minimapa 55–65 [C: tapin].
- Variante "quero ver o alcance": manter `A` + clique esquerdo (círculo visível) em vez do Attack Move Click.
- Mergulho de torre: lembrar que ataque-mover ignora "Apenas campeões" → usar clique direito com "Apenas campeões" segurado [C: Xpecial].
- Não usar: ataque-mover no clique esquerdo se o jogador clica muito em campeões/wards para ver status, ou se ele já tem binds manuais de mover/selecionar (a caixa reescreve tudo) [F: wiki; C: coach Skill Capped].

### 3.5 Suporte
Base detalhada (estudo cobriu bem):
- Control Ward mora no slot de Missão de Rota desde 26.3; 26.2 liberou dois binds para esse slot [F: notas 26.2 de 21/01/2026; Pharos 26.3].
- Slot de Missão de Rota com indicador (`evtSmartCastWithIndicatorRoleBound` ou normal cast em `Shift`+tecla) [C: Skill Capped 2026].
- Ping de visão inimiga + "Precisa de visão" com tecla [C: Dignitas 2021; Varry].
- F-tecla extra no ADC (ex.: `evtSelectAlly4=[F5],[Button 5]`) — qual F é o ADC segue a ordem do placar (não confirmado).
- Conflito comum a verificar: a mesma tecla no slot de item e no slot de rota → solta os dois (ver `binds-e-patch.md`).
- Minimapa 65–75 [C: tapin].

### 3.6 Modificadores de estilo

| Estilo | O que muda | Por quê | NÃO usar quando |
|---|---|---|---|
| **Iniciante / voltando depois de muito tempo** | Quick cast com indicador em tudo (ou normal cast nas habilidades que ainda erra); câmera Semi-Locked ou Dinâmica; só 3 mudanças por sessão | indicador ensina alcance; turbosmurfs: normal cast em campeão novo por algumas partidas [C] | o jogador já tinha quick cast antes de parar (memória volta rápido; não regredir) |
| **Mecânico / combo rápido** | Quick cast puro em tudo; normal cast só em `Shift`; "Lançar a habilidade pressionada ao pressionar outra" ligado se o campeão encadeia; ataque-mover click | indicador atrasa ao soltar [C: Skill Capped] | jogador erra muito skillshot longo (aí indicador em `Shift`) |
| **Peel / encantador** (Lulu, Janna, Soraka, Nami, Karma) | Self-cast em `Alt`+tecla nas habilidades de escudo/cura; "Apenas campeões" segurado; F1–F5 mantendo F1 = você; cast pelo retrato do aliado (passar o mouse no retrato e apertar a tecla) | não errar escudo em minion; F-tecla mira aliado com normal cast (wiki antiga, não confirmado em 2026) | o jogador não usa `Alt` (aí ver linha abaixo) |
| **Engage** (Alistar, Nautilus, Rell, Leona, Malphite) | Quick cast puro nas habilidades de entrada; `Shift`+tecla para conferir alcance do W/Q; Flash é sempre quick | combo W→Q→Flash depende de quick (Varry, Mobafire 26.23) [C] | — |
| **Muitos alvos próprios / self-cast frequente** | Opção A: `Alt`+tecla (padrão). Opção B: self-cast numa tecla única perto (ex.: `C` para a habilidade de escudo) — guides-factory 10/2026 mostra self-cast em `C` como "só um layout" [C]. Desde 26.23/26.24 `C` é o push-to-talk da voz da equipe: usar outra tecla ou mover o PTT. Opção C: perfil por campeão (26.8) | reduz acordes de 2 teclas no campeão que mais usa | o jogador tem só um campeão desse tipo e joga outros muito: prefira perfil por campeão a mudar global |
| **TDAH / quer pouca coisa** | Ver regra 4.6 | menos teclas, menos mudanças | — |

Self-cast de item: se o jogador moveu as teclas de item, os binds `Alt`+número podem não acompanhar (Redenção/Mikael/Medalhão saem no slot errado). Verifique sempre que propor self-cast [R].

---

## 4. Regras de julgamento: "isso se aplica a ESTE jogador?"

Aplique antes de propor qualquer coisa de pro ou de pacote. Se uma regra disser "não", descarte e diga o motivo em uma linha.

### 4.1 Monitor e Hz
- Pros jogam 1080p em 240–360 Hz. Se o jogador tem 60–144 Hz: copiar FPS 240 de pro não faz sentido; siga `desempenho-windows.md`.
- Resolução diferente de 1080p (1440p, ultrawide): HUD/minimapa ficam proporcionalmente menores → pode precisar de minimapa e cursor maiores que os ranges deste arquivo [R].
- Dois monitores: modo sem bordas pode ser preferência legítima (alt-tab) [C: lol-coaching].
- Resolução fora do menu / proporção esticada: NÃO propor (zona cinza alta, ver `risco-de-ban.md`).

### 4.2 Mouse
- Sem botões laterais: "Apenas campeões" em `~`/`'` ou `T`; trinket em `T` (só um dos dois; `T` é a roda de emotes por padrão, mover a roda); não propor nada em `[Button 4]`/`[Button 5]`.
- Com botões laterais: preferir lateral para "Apenas campeões", trinket ou Attack Move Click.
- DPI/sensibilidade: nunca trocar para o número de um pro. Se o jogador reclama de cursor passando do alvo: baixar a velocidade do mouse no jogo em passos de 5 antes de mexer no DPI [C: turbosmurfs 2026]. Sugerir aceleração do Windows desligada (ver `desempenho-windows.md`).
- Mudar sensibilidade: deixar fixa ~1 mês antes de julgar [C: lol-coaching].

### 4.3 Costume antigo
- Hábito que o jogador declarou que não quer perder (ex.: `V` para "Cuidado", câmera travada, `A` sem clique) vence qualquer config de pro. Proponha alternativa só se resolver um erro que ele relatou.
- Quem vem de muitos anos de point-and-click: não propor WASD (Riot: point-and-click com leve vantagem de vitória em 04/2026) [C: turbosmurfs, lol-coaching].
- Câmera travada → livre: só se ele quiser; oferecer a escada Semi-Locked → Fixed → Per-Side → livre e avisar que piora antes de melhorar (~20 partidas).

### 4.4 Mão
- Canhoto que usa mouse na esquerda: teclas de habilidade ficam no lado direito do teclado; não aplique o layout QWER/`Shift`/`Alt` sem perguntar. Pergunte quais teclas ele alcança sem mover a mão [R].
- Mão pequena / desconforto: evitar acordes `Alt`+`R`, `Shift`+`F`; preferir tecla única ou botão do mouse.

### 4.5 Rota principal
- Use o pacote da rota principal. Rota secundária muito diferente (ex.: ADC + suporte encantador): resolver com **perfil por campeão** (26.8, só dentro do jogo) em vez de bagunçar o global [F: notas 26.8, 2026-04-14].
- Atenção: perfis por campeão só salvam se o PersistedSettings.json não estiver travado no momento da edição (não confirmado onde ficam gravados; ver `arquivos-e-nuvem.md`).

### 4.6 TDAH (ou o jogador pediu "pouca coisa")
- Máximo 3 mudanças de bind por sessão; testar 1 sessão (Prática + 1 partida normal) antes da próxima leva [C: lol-coaching "uma categoria por sessão"; tapin "mude uma coisa, teste"].
- Preferir opções que **removem** decisões: quick cast em tudo, "Apenas campeões" segurado (não alternado — não precisa lembrar o estado), auto-ataque off, ocultar emotes/chat inimigo.
- Menos teclas: não criar binds novos se um padrão resolve; não espalhar pings em 4 teclas — usar a roda de ping.
- Evitar estados escondidos: alternâncias (câmera toggle, "Apenas campeões" toggle) só se ele pedir.
- Regra de volta atrás: se depois de ~10 partidas a mudança ainda custa cliques, desfazer sem culpa [C: lol-coaching].

---

## 5. Truques limpos populares (e o risco de report)

Todos são opções do próprio jogo. Classe de ban e provas completas: `risco-de-ban.md`. Aqui o foco é "vale a pena" e "pode gerar report".

| Truque | Como | Por que vale | Risco |
|---|---|---|---|
| Maestria junto do feitiço | `evtChampMasteryDisplay=[Ctrl][6],[r]` (vírgula = várias teclas; a wiki confirma >2 teclas por evento) | mostrar maestria ao usar R/Flash; estética | Config nativa. Nenhum ban documentado por isso; o único caso parecido (2016) usava macro de mouse Razer e o jogador admitiu testar combo [F: archive.runeterra.net, 2016-01-21]. Se a maestria aparecer a cada luta, inimigos/aliados podem reportar por spam (não confirmado com caso real). Relato de 12/11/2026 diz que algumas edições escondidas pararam no 26.17: testar na Prática. |
| Emote junto de feitiço | mesmo esquema com `evtEmote*` ou `evtRadialEmotePlaySlot*` | — | Emote a cada Q/W/E = spam visual. Recomende só em R ou Flash, ou nenhum. Varry prefere emote só pela roda [C, 2025-09-25]. Duas AÇÕES de jogo numa tecla (não emote) = cinza alto: recusar (ver `risco-de-ban.md`). |
| Ward com indicador | trinket e slot de Missão de Rota em quick cast com indicador | ward no mato certo, sem atraso do normal cast | Nenhum. |
| "Apenas campeões" em tecla boa | botão lateral ou `T`, modo segurar | não clicar minion/ward/torre | Nenhum. Lembrar: não vale para ataque-mover. |
| Ping de visão inimiga | `evtPlayerPingAreaIsWarded` numa tecla (padrão `H` segundo a wiki) | avisa onde o inimigo tem visão; essencial para suporte e jungle [C: Dignitas 2021] | Spam de ping é comportamento reportável; o próprio jogo tem `/muteping` [F: Riot Support Chat Commands 2025-03-07]. Recomende 1 ping por informação. |
| Smart ping / roda de ping | segurar `G` (ou `Alt`/`Ctrl`) + arrastar | 8 pings sem decorar teclas; ideal para TDAH | Mesmo cuidado com spam. |
| Pings MIA / "A caminho" | `evtPlayerPingMIA`, `evtPlayerPingOMW` em teclas próprias | "os dois pings mais importantes" [C: Skill Capped 2026] | Idem. |
| Timer de Flash pelo chat | "Mostrar horário no chat" ligado; pingar o Flash inimigo gera hora → somar 5 min | substitui app de timer (apps de timer de feitiço inimigo são proibidos desde 26/08/2025 [F: Riot Developer Policy]) | Nenhum (é manual). |
| Ocultar emotes/chat inimigo | `HideEnemySummonerEmotes=1`; visibilidade de chat | menos tilt [C: Skill Capped 2026] | Nenhum. |
| Tecla do Golpear/ward fácil | trinket fora do `4` | ward/ward hop mais rápido | Nenhum. |

Regra para propor truque com emote/maestria: pergunte se o jogador quer; avise em uma linha que "aparecer toda hora pode irritar e gerar report por spam"; padrão recomendado = só na R ou só no Flash.

---

## 6. Lacunas conhecidas (avise se o usuário perguntar)
- Nenhum pro (de nenhuma rota) explicou publicamente por que usa câmera/quick cast/HUD específicos em 2025–2026. Motivos = coaches.
- Kiin, Canyon, Duro, Xun, Oner (fonte única), Ruler (fontes divergentes): números incompletos ou conflitantes.
- Bases de pro (prosettings, esportsettings, proaiming) têm datas diferentes por jogador; valores mudam quando o pro troca de mouse.
- Reddit não foi lido nesta pesquisa (limite/timeout); nada de r/summonerschool.
- Comportamento de F2–F5 como alvo de cast em 2026 e "Self+Smart cast" vs `Alt`: não testados.

## Fontes principais (datas)
- prosettings.net lista e páginas de jogador (2026; Keria 27/07, Gumayusi 15/07, Faker 23/02, JoJo 20/01) — https://prosettings.net/lists/league-of-legends/
- proaiming.com, tabela de 37–38 pros (2026-09-28) — https://proaiming.com/en/players/league-of-legends/ ; finalistas Worlds 2026 (2026-11-11) — https://proaiming.com/en/guides/worlds-2026-finalists-settings/
- esportsettings.com, páginas de Oner, Ruler, Gumayusi (2026) — https://esportsettings.com/game/leagueoflegends/
- Skill Capped, "65 settings and hotkeys for Season 16" (2026-01-23) — https://www.youtube.com/watch?v=pn5kd5AJNbY
- Varry, "Full Pro player In-game Settings" (2025-09-25) — https://www.youtube.com/watch?v=Enp7pAuIGXI
- lol-coaching.net, best settings + por rota (2026-08-23) — https://lol-coaching.net/blog/best-league-of-legends-settings-graphics-hotkeys-camera-and-hud
- turbosmurfs.gg (2026-10-27) — https://turbosmurfs.gg/article/best-lol-settings-play-like-a-pro
- tapin.gg, minimapa por rota (09/2026, patch 26.18) — https://tapin.gg/blogs/best-league-of-legends-settings-2026
- Dignitas, auto attacking (2022-03-29) — https://dignitas.gg/articles/the-fundamentals-of-auto-attacking-like-a-pro-in-league-of-legends ; support settings (2021-04-02) — https://dignitas.gg/articles/client-settings-all-support-players-should-know
- Xpecial, "What's the deal with attack move?" (sem data) — https://www.youtube.com/watch?v=2M5wQjM-L6o
- OP.GG talk: Lee Sin smart cast (2026-05-28), ward hop (2024-11-09)
- playhub.com (2026-02-23) — https://playhub.com/blog/league-of-legends/best-lol-hotkeys-and-settings-557114
- Wiki LoL: Controls and Hotkeys, Click_to_Move (2026-06-03), Settings — https://wiki.leagueoflegends.com/en-us/Controls_and_Hotkeys
- Notas 26.2 (2026-01-21), 26.8 (2026-04-14); Pharos 26.3 (2026-02-04)
- Riot Developer Policy (timers proibidos) — https://developer.riotgames.com/docs/lol
- Caso 2016 macro Razer — https://archive.runeterra.net/na/player-behavior-moderation/cI41gTAt
