# Arquivos de config do LoL e sincronia com a nuvem

Referência para IA. Data de referência: 11/12/2026, patch 26.24. Fonte principal: wiki LoL "Controls and Hotkeys" (seção de arquivos atualizada em 02/12/2024, V14.23) e "Settings"; Riot Support Hotkeys FAQ (21/04/2026); testes práticos feitos em 12/2026.
Marcação: "(não confirmado)" = inferência ou fonte única. Nunca apresente como fato.

## 1. Onde ficam

| Caminho | O que é | A skill pode |
|---|---|---|
| `<install>/Config/game.cfg` | Vídeo, desempenho, HUD, câmera, som, opções de jogo. Formato INI. | Ler e editar (jogo fechado). |
| `<install>/Config/input.ini` | Binds (`[GameEvents]`, `[HUDEvents]`, `[Quickbinds]`, `[MouseSettings]`, `[ModifierEvents]`, `[ShopEvents]`, `[WASD]`...). Formato INI. | Ler e editar (jogo fechado). |
| `<install>/Config/PersistedSettings.json` | Espelho local da nuvem da Riot. O jogo LÊ ESTE para binds. | Ler e editar (jogo fechado), travar/destravar. |
| `<install>/DATA/CFG/defaults/SettingsToPersist.json` | Dicionário do que sincroniza com a nuvem. | Só ler. Nunca editar. |
| `<install>/Config/*.yaml` (`LCUAccountPreferences.yaml`, `LeagueClientSettings.yaml`, `PerksPreferences.yaml`...) | Preferências do cliente (LCU). Podem ter dados de conta. | NÃO ler, NÃO imprimir. Fora do escopo. |
| `<install>/Config/Champions/`, `Config/Global/`, `ItemSets.json` | Item sets. Não têm binds. | Ignorar. |

- `<install>` padrão: `C:\Riot Games\League of Legends`. Pode estar em outro disco. Use `lolcfg.mjs localizar`; nunca chute caminho.
- Mudanças em arquivo só valem ao abrir o jogo de novo (wiki). Editar com partida aberta não faz efeito e pode ser sobrescrito.
- `CfgVersion` no game.cfg usa a numeração interna 16.x = patch público 26.x (ex.: `16.23.x` = patch 26.23).

## 2. Formato do PersistedSettings.json

```json
{
    "description": "The settings in this file are persisted server-side. ...",
    "files": [
        {
            "name": "Game.cfg",
            "sections": [
                { "name": "General", "settings": [ { "name": "CameraMode", "value": "0" } ] }
            ]
        },
        {
            "name": "Input.ini",
            "sections": [
                { "name": "GameEvents", "settings": [ { "name": "evtCastSpell1", "value": "[q]" } ] }
            ]
        }
    ]
}
```

Regras de escrita:
- Indentação 4 espaços. Manter CRLF se o original tiver CRLF. Todo `value` é string (`"0"`, `"[q]"`, `"[Ctrl][6],[r]"`).
- `files[].name` é exatamente `Game.cfg` ou `Input.ini` (maiúsculas assim).
- Editar só o `value` de chaves existentes, ou acrescentar `{name,value}` na seção certa. Seção errada = ignorada (wiki).
- JSON inválido = jogo pode zerar TODAS as configs (Fandom 2024). Sempre validar o JSON depois de gravar e reler.

## 3. O que sincroniza com a nuvem (SettingsToPersist.json)

| Arquivo / seção | Sincroniza? |
|---|---|
| `Input.ini` inteiro | Sim |
| Game.cfg `[HUD]`, `[Volume]`, `[Chat]` (também `TFTHUD`, `ItemShop`, `FloatingText`, `LossOfControl`, `ColorPalette`, `TFTChat`) | Sim, seção inteira |
| Game.cfg `[General]` | Só chaves selecionadas: `CameraMode`, `CameraModeWASD`, `ClampCastTargetLocationWithinMaxRange`, `EnableTargetedAttackMove`, `AutoAcquireTarget`, `SnapCameraOnRespawn`, `RelativeTeamColors`, `TargetChampionsOnlyAsToggle`, `EnableLeftMouseButtonAttackMove`, `GameMouseSpeed`, `CursorScale`, `EnableScreenShake`, `CameraZoomOnMouseScroll`, `DynamicCameraSpeed`, `OffsetEdgepanSpeed`, `CameraOffsetScale`, `EnableScoutAheadPopOut`, `FlashHandlingType`, `DashHandlingType`, `WASDMovementRotation`, `PredictMovement`, `ShowTurretRangeIndicators`, `AlwaysShowExtendedTooltips`, idioma, áudio e outras (cerca de 31 no total) |
| Game.cfg `[Performance]` | Não, exceto `EnableHUDAnimations` |
| Vídeo (`WindowMode`, `Width`, `Height`, `WaitForVerticalSync`, `FrameCapType`, qualidades, `EnableFXAA`, `HideEyeCandy`...) | Não. Vive só no game.cfg local. A wiki confirma: vídeo é "device-specific". |

Consequência para a skill:
- Vídeo/desempenho: editar só `game.cfg`. Não precisa travar nada. Não volta sozinho.
- Binds e opções sincronizadas: editar `input.ini` E o bloco correspondente do JSON, e travar o JSON. Senão a nuvem desfaz.
- A lista exata muda por patch. Antes de decidir, ler o `SettingsToPersist.json` do usuário (`"persisted": true/false` por arquivo/seção/chave).

## 4. Nuvem x somente leitura (fato testado)

1. JSON destravado: o cliente baixa a nuvem no login e grava ao sair. Edição local no JSON ou no input.ini é sobrescrita.
2. O jogo lê os binds do JSON, não do input.ini. O input.ini sozinho às vezes funciona, às vezes não (prosettings.gg, 12/04/2025). Regra: manter os dois iguais.
3. Editar com jogo e cliente fechados + marcar o JSON como somente leitura = a edição vale. A wiki confirma: "Enabling a file's Read-only Windows attribute will prevent the game from overwriting the current options".
4. Efeito colateral: com o JSON travado, mudanças feitas pelo menu do jogo NÃO salvam (wiki: "Read-only must be disabled" para salvar). Também vale para opções novas (binds por campeão do 26.8, voz, Learn Spell on Cast).
5. Patch grande pode resetar mesmo travado (relatos de usuário, prosettings.gg 2025, turbosmurfs 27/10/2026). (não confirmado oficialmente)

Fluxo obrigatório para mudar algo pelo menu com JSON travado:
`destravar` → abrir jogo (Practice Tool) → mudar no menu → sair do jogo → conferir arquivos → `travar`.

Fluxo da skill para editar por arquivo:
1. Conferir que `League of Legends.exe`, `LeagueClient.exe`, `LeagueClientUx.exe` estão fechados. Se abertos: parar e pedir para fechar.
2. Backup datado da pasta Config.
3. Destravar JSON → editar JSON + input.ini (+ game.cfg) → travar JSON (padrão) → reler e verificar.
4. Pedir ao usuário para testar no Practice Tool antes de partida valendo.
5. Avisar: "enquanto travado, o que você mudar no menu não salva".

Alternativa oficial da Riot (Hotkeys FAQ, 21/04/2026), só se o usuário NÃO quiser travar: aplicar com `travar:false` (jogo fechado, como sempre); depois o PRÓPRIO usuário abre o cliente, entra num Custom Game e sai, para o servidor gravar a versão nova. A skill não edita nada com o cliente aberto. Se a nuvem desfizer mesmo assim, voltar ao fluxo com trava.

## 5. Reset e recuperação

| Situação | Ação | Fonte |
|---|---|---|
| Binds quebrados | Restaurar backup da skill (`lolcfg.mjs restaurar`). | — |
| Reset só dos binds | Apagar `input.ini` e esvaziar o bloco "Input.ini" do JSON, com jogo fechado. | Riot Support, Mouse and Keyboard Issues, 24/03/2026 |
| Reset total | Fechar jogo e Riot Client, apagar tudo em Config, abrir Riot Client, apagar o que reaparecer, logar, jogar ~5 min de Custom. | Riot Support, Reset Configuration Files, 19/09/2026 |
| Tecla inválida (`[thisisatest]`) | Vira "sem bind". | wiki |

Nunca apagar nada sem backup e sem OK do usuário.

## 6. Tabelas de valores do game.cfg

Regra: o script deve achar a chave na seção onde ela já existe no arquivo do usuário. A coluna "Seção" é a típica.

### Vídeo e desempenho

| Chave | Seção típica | Valores |
|---|---|---|
| `FrameCapType` | Performance | 3=25, 4=30, 5=60, 6=80, 7=120, 8=144, 9=200, **2=240**, 10=sem limite. O índice NÃO é o FPS. Guias antigos dão mapas diferentes; vale esta tabela (testada em 12/2026). |
| `WindowMode` | General | 0=tela cheia, 1=janela, 2=sem bordas |
| `Width` / `Height` | General | Só resoluções que o menu oferece. Fora disso = risco (ver risco-de-ban.md). |
| `WaitForVerticalSync` | General | 0=off, 1=on |
| `CharacterQuality`, `EffectsQuality`, `EnvironmentQuality` | Performance | 0=Muito baixo, 1=Baixo, 2=Médio, 3=Alto, 4=Muito alto |
| `ShadowQuality` | Performance | 0=desligado, 1=Baixo ... 4=Muito alto |
| `EnableFXAA` | (achar no arquivo) | 0/1 |
| `EnableHUDAnimations` | Performance | 0/1. Única chave de Performance que sincroniza. |
| `HideEyeCandy` | General | 0/1. Tira bichos e enfeites do mapa. |

### Câmera e jogo

| Chave | Seção | Valores |
|---|---|---|
| `CameraMode` | General | "Modo de câmera padrão" (aba Câmera, desde 25.20). 0=livre, 1=travada (fonte de terceiros anterior ao 25.20; não confirmado). Outros valores: sem tabela. Prefira mudar pelo menu e ler o número depois. |
| `CameraLockMode` | General | Ordem da wiki: Por lado, Fixa, Semifixa. Numeração 0/1/2 inferida (não confirmado). |
| `CameraModeWASD`, `DynamicCameraLockMode`, `DynamicCameraSpeed`, `OffsetEdgepanSpeed`, `CameraOffsetScale`, `EnableScoutAheadPopOut`, `FlashHandlingType`, `DashHandlingType` | General | Só têm efeito no esquema WASD (25.24+). Não mexer para quem joga clique-para-mover. |
| `MapScrollSpeed` | HUD | 0 a 1 (slider). `-0.1667` desliga o movimento da câmera pela borda (wiki; verificar no Practice Tool). |
| `KeyboardScrollSpeed` | HUD | 0 a 1 |
| `SnapCameraOnRespawn` | General | 0/1 = "Mover câmera ao reviver" |
| `ClampCastTargetLocationWithinMaxRange` | General | 0/1. Habilidade mirada fora do alcance sai no alcance máximo (melhorado no 26.11). |
| `EnableTargetedAttackMove` | General | 0/1 = "Ataque-mover no cursor" |
| `AutoAcquireTarget` | General | 0/1 = "Atacar automaticamente" (auto-ataque automático). Sincroniza. |
| `TargetChampionsOnlyAsToggle` | General | 0=segurar, 1=alternar |
| `EnableLeftMouseButtonAttackMove` | General | 0/1. Ligado reescreve binds de mover/selecionar/ataque-mover. Deixar 0 se o usuário edita binds de mouse. |
| `RelativeTeamColors` | General | 0/1 = cores relativas de time |
| `ShowTurretRangeIndicators` | General | Só funciona em Co-op vs IA. Inútil em partida normal. |
| `LearnSpellOnCast` | General | 0/1 (opção do 26.7) |
| `MinimapScale`, `GlobalScale` (HUD), `CursorScale` | HUD/General | Sliders. Mudar pelo menu é mais seguro. |
| `RollerButtonSpeed` | input.ini `[MouseSettings]` | Sensibilidade do zoom na roda. 0 desliga o zoom. Só existe se for adicionada à mão. |

### Chaves para NÃO usar

| Chaves | Motivo |
|---|---|
| `GraphicsSlider`, `EnableGrassSwaying`, `CharacterInking`, `Budget*`, `AutoPerformanceSettings`, `PreferDX9LegacyMode`, `PreferOpenGLLegacyMode`, `UserSetResolution` | Obsoletas: não existem no game.cfg de 2026. DX11 é obrigatório desde 25.21. |
| `EnableParticleOptimizations`, `EnableThreadedRendering`, `AdaptiveFrameCap`, `EnableSlowRender`, `SkinVODisable`, `Render3DCharacterModel`, `CharacterInkingSampleRate`, `EnableFPSCounter` | Inventadas por sites que vendem "gerador de config" (2026). Não existem no arquivo real nem na wiki. |
| `ShowGodray`, `MinimapOpacity`, `BindSysKeys`, `EnableLightFx`, `EnableReplayApi`, `PredictMovement` | Existem, mas sem efeito documentado. Não mexer sem pedido explícito. `EnableReplayApi=1` abre porta local. |

Regra geral: só criar chave que não existe no arquivo do usuário se ela estiver documentada nestas referências (tabelas acima, `pros-e-funcoes.md`, `binds-e-patch.md`) ou no `SettingsToPersist.json` dele. Avise o usuário que é chave nova e peça para conferir no jogo. Chave da lista "NÃO usar": nunca.

## 7. Perecibilidade

- A seção de arquivos da wiki é de 12/2024; WASD, slot de rota, binds por campeão e voz vieram depois.
- Onde o jogo grava os binds por campeão (26.8): não confirmado.
- A Riot vai trocar o cliente em 2027 (New Dawn). Tudo aqui pode mudar. Se o arquivo do usuário não bater com este documento, confiar no arquivo e avisar.
