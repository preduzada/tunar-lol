# Desempenho: gráficos do jogo e ajustes do Windows

Referência para IA. Data de referência: 11/12/2026, patch 26.24.
Aviso de evidência: quase ninguém mediu FPS no LoL. As recomendações abaixo vêm da Riot (sem números), de guias e de medições em outros jogos. Nunca prometa "+X FPS". O gargalo típico do LoL é a CPU (thread principal), não a placa de vídeo.

## 1. Quem faz o quê

| Tipo | Quem | Como |
|---|---|---|
| A. game.cfg (vídeo, desempenho) | Skill, por arquivo | `lolcfg.mjs aplicar` com bloco `config`. Jogo fechado. Vídeo não sincroniza com a nuvem: não precisa travar. |
| B. Leitura do sistema (taxa do monitor, VBS, processos abertos) | Skill pode rodar | Comandos só de leitura (seção 4). Rodar e explicar o resultado. |
| C. Ajuste do Windows por registro do usuário (HKCU, sem admin) | Skill roda, com OK do usuário | Um OK para o pacote (1 linha por ajuste + "dá para desfazer"). Antes, salvar o valor antigo (comando "Ver") num arquivo na pasta de backup da skill. |
| D. Programas de terceiros (Discord, Adrenalin/NVIDIA, RTSS, cliente do LoL) | Skill quando houver comando seguro (fechar processo, tirar da inicialização pelo `StartupApproved` do HKCU); senão o usuário pelo menu | Não edita arquivos de configuração desses programas. Quando só der pelo menu, dê o caminho em 1 linha. |
| E. Coisas que a skill NUNCA faz nem sugere | — | Seção 6. |

## 2. Ajustes no game.cfg (tipo A)

Valores: ver arquivos-e-nuvem.md seção 6.

| Ajuste | Valor recomendado | Por quê | Evidência |
|---|---|---|---|
| Limite de FPS (`FrameCapType`) | `2` (240). Monitor acima de 240 Hz: `10` (sem limite). PC esquentando/notebook na bateria: valor igual à taxa do monitor (`8`=144, `5`=60). | Limitar evita gastar CPU à toa. Abaixo da taxa do monitor fica com sensação de lento. | Opinião de guias; sem medição no LoL. |
| VSync (`WaitForVerticalSync`) | `0` | Remove atraso de 1+ quadro. Tearing é o custo. | Unânime (Riot e guias), sem medição. |
| Sombras (`ShadowQuality`) | `0` | Maior custo visual que não ajuda a jogar. | Opinião. |
| Efeitos / Ambiente / Personagem | `2` (Médio) em PC médio; `0`–`1` em PC fraco | Efeitos pesam mais em luta de equipe. | Riot: "reduza as configs", sem número. |
| Anti-serrilhado (`EnableFXAA`) | PC fraco: `0`. Senão, gosto. | Custo pequeno de GPU. | Riot lista desligado no guia de PC fraco. |
| Animações do HUD (`EnableHUDAnimations`) | `0` | Riot manda desligar no guia de desempenho. Sincroniza com a nuvem (travar JSON). | Riot, sem número. |
| Enfeites (`HideEyeCandy`) | `1` em PC fraco | Tira bichos e enfeites do mapa. | Opinião. |
| Modo de janela (`WindowMode`) | `0` (tela cheia) é o mais rápido. Se o usuário quer `2` (sem bordas), aplicar também "Otimizações para jogos em janela" (seção 3.2). | Sem bordas passa pelo compositor do Windows. Relato: 138 FPS sem bordas x 240 tela cheia. | Anedota (lolnow.gg, 08/10/2025). Testar 2 partidas de cada. |
| Resolução (`Width`/`Height`) | Só as que o menu oferece. | Fora do menu = risco (risco-de-ban.md). | — |

Perfis prontos (ponto de partida; ajustar ao gosto do usuário):

| Perfil | FrameCapType | Sombras | Efeitos/Ambiente/Personagem | FXAA | HUD anim. | Eye candy | Janela |
|---|---|---|---|---|---|---|---|
| Competitivo (PC bom) | 2 | 0 | 2/2/3 | gosto | 0 | gosto | 0 |
| Equilibrado | 2 | 0 | 2/2/2 | 1 | 0 | 0 | 0 ou 2 + otimização de janela |
| PC fraco | igual ao monitor | 0 | 0/0/1 | 0 | 0 | 1 | 0 |

Como medir: Ctrl+F no jogo mostra FPS e ping. Comparar no Practice Tool ou num replay, na mesma cena, antes e depois. Olhar quedas em luta de equipe, não só a média.

Cliente (tipo D, menu do cliente > Configurações > Geral): "Modo de baixo desempenho" se o cliente engasgar; "Fechar cliente durante a partida" ajuda PC com pouca RAM (custo: fim de partida demora mais). Fonte: Riot (01/05/2024).

## 3. Ajustes do Windows (tipo C, a skill roda com OK)

Regras:
- Rodar no PowerShell normal (sem admin). Todos mexem só no usuário atual (HKCU).
- Antes de mudar, mostrar o valor atual com o comando "Ver".
- Pode aplicar o pacote aprovado de uma vez. Se o usuário disser que piorou, rodar o "Desfazer" do item.
- A skill roda o comando; caminho pelo menu só se o usuário preferir fazer à mão.

### 3.1 Desligar gravação em segundo plano (Game DVR / Xbox)
Por quê: a Riot lista Game DVR entre os overlays que atrapalham (Riot Support "Disabling Overlays", 20/05/2026).
Menu: Configurações > Jogos > Capturas > desligar "Gravar o que aconteceu".

```powershell
# Ver
Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR' -ErrorAction SilentlyContinue | Select-Object AppCaptureEnabled, HistoricalCaptureEnabled
Get-ItemProperty 'HKCU:\System\GameConfigStore' -Name GameDVR_Enabled -ErrorAction SilentlyContinue

# Aplicar (desligar)
$k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR'
if (-not (Test-Path $k)) { New-Item -Path $k | Out-Null }
New-ItemProperty -Path $k -Name AppCaptureEnabled -Value 0 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path $k -Name HistoricalCaptureEnabled -Value 0 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path 'HKCU:\System\GameConfigStore' -Name GameDVR_Enabled -Value 0 -PropertyType DWord -Force | Out-Null

# Desfazer (religar)
$k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR'
New-ItemProperty -Path $k -Name AppCaptureEnabled -Value 1 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path $k -Name HistoricalCaptureEnabled -Value 1 -PropertyType DWord -Force | Out-Null
New-ItemProperty -Path 'HKCU:\System\GameConfigStore' -Name GameDVR_Enabled -Value 1 -PropertyType DWord -Force | Out-Null
```
Depois de aplicar, conferir no menu que a opção aparece desligada (nomes das chaves: conhecidos, não citados pelo estudo).

### 3.2 Otimizações para jogos em janela (só se usar sem bordas)
Por quê: liga o modelo "flip" em janelas e sem bordas, reduz a diferença para tela cheia (staged.gg, 28/10/2026; sem medição no LoL).
Menu: Configurações > Sistema > Tela > Elementos gráficos > Configurações padrão (ou "Alterar configurações gráficas padrão") > ligar "Otimizações para jogos em janela".
O valor é uma lista `chave=valor;`. O comando preserva o que já existe e guarda backup.

```powershell
# Ver
Get-ItemProperty 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences' -Name DirectXUserGlobalSettings -ErrorAction SilentlyContinue

# Aplicar
$k = 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
$bakDir = Join-Path $env:LOCALAPPDATA 'tunar-lol'
if (-not (Test-Path $bakDir)) { New-Item -ItemType Directory -Path $bakDir | Out-Null }
if (-not (Test-Path $k)) { New-Item -Path $k | Out-Null }
$old = (Get-ItemProperty -Path $k -Name DirectXUserGlobalSettings -ErrorAction SilentlyContinue).DirectXUserGlobalSettings
$bakFile = Join-Path $bakDir 'DirectXUserGlobalSettings.bak.txt'
if (-not (Test-Path $bakFile)) { "$old" | Out-File -FilePath $bakFile -Encoding utf8 }  # não sobrescreve o backup original se rodar 2x
$parts = @("$old" -split ';' | Where-Object { $_ -and $_ -notmatch '^SwapEffectUpgradeEnable=' })
$new = (($parts + 'SwapEffectUpgradeEnable=1') -join ';') + ';'
New-ItemProperty -Path $k -Name DirectXUserGlobalSettings -Value $new -PropertyType String -Force | Out-Null

# Desfazer (volta ao valor salvo)
$k = 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
$bak = (Get-Content (Join-Path $env:LOCALAPPDATA 'tunar-lol\DirectXUserGlobalSettings.bak.txt') -Raw).Trim()
if ([string]::IsNullOrWhiteSpace($bak)) { Remove-ItemProperty -Path $k -Name DirectXUserGlobalSettings -ErrorAction SilentlyContinue }
else { New-ItemProperty -Path $k -Name DirectXUserGlobalSettings -Value $bak -PropertyType String -Force | Out-Null }
```
Vale a partir da próxima abertura do jogo.

### 3.3 Desligar a aceleração do mouse ("Aumentar precisão do ponteiro")
Por quê: o mesmo movimento leva o cursor a distâncias diferentes conforme a velocidade. Atrapalha mira de habilidade. Consenso de guias.
Menu: Configurações > Bluetooth e dispositivos > Mouse > Configurações adicionais do mouse > Opções de ponteiro > desmarcar "Aumentar precisão do ponteiro".

```powershell
# Ver (1/6/10 = ligado; 0/0/0 = desligado)
Get-ItemProperty 'HKCU:\Control Panel\Mouse' | Select-Object MouseSpeed, MouseThreshold1, MouseThreshold2

# Aplicar (desligar, vale na hora e grava no registro)
Add-Type -Namespace TunarLol -Name Mouse -MemberDefinition '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint b, int[] c, uint d);'
[TunarLol.Mouse]::SystemParametersInfo(0x0004, 0, [int[]](0,0,0), 0x03)

# Desfazer (padrão do Windows: limiares 6 e 10, aceleração 1)
Add-Type -Namespace TunarLol -Name Mouse -MemberDefinition '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint b, int[] c, uint d);'
[TunarLol.Mouse]::SystemParametersInfo(0x0004, 0, [int[]](6,10,1), 0x03)
```
`0x0004` = SPI_SETMOUSE; `0x03` = gravar no perfil e avisar o sistema. Se o `Add-Type` já rodou na mesma janela, pular essa linha.
Avisar: a sensação do mouse muda; dar alguns dias para acostumar. Não mexer na velocidade do ponteiro do Windows junto.

### 3.4 Desligar tela cheia otimizada só no exe do jogo (condicional)
Usar SÓ se: o FPS fica preso abaixo do limite em sem bordas/tela cheia e o 3.2 não resolveu. A Riot sugere isso "se travar" e diz que precisa refazer a cada patch (Riot Support, 04/09/2025).

```powershell
# Ajustar o caminho com o <install> real (lolcfg.mjs localizar)
$exe = 'C:\Riot Games\League of Legends\Game\League of Legends.exe'
$k = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers'

# Ver
Get-ItemProperty -Path $k -Name $exe -ErrorAction SilentlyContinue

# Aplicar
if (-not (Test-Path $k)) { New-Item -Path $k | Out-Null }
New-ItemProperty -Path $k -Name $exe -Value '~ DISABLEDXMAXIMIZEDWINDOWEDMODE' -PropertyType String -Force | Out-Null

# Desfazer
Remove-ItemProperty -Path $k -Name $exe -ErrorAction SilentlyContinue
```
Se o "Ver" já mostrar outro valor (ex.: `~ HIGHDPIAWARE`), não sobrescrever: juntar (`~ HIGHDPIAWARE DISABLEDXMAXIMIZEDWINDOWEDMODE`) e guardar o antigo para desfazer.

### 3.5 Modo de Jogo
Deixar no padrão (ligado). Teste em outro jogo: sem efeito na média. Não mexer.

## 4. Leituras que a skill pode rodar (tipo B)

```powershell
# Taxa real do monitor (escolher o limite de FPS). 60 num monitor de 144 = cabo/config errada.
Get-CimInstance Win32_VideoController | Select-Object Name, CurrentRefreshRate, CurrentHorizontalResolution, CurrentVerticalResolution

# VBS/HVCI: VirtualizationBasedSecurityStatus 2 = rodando; SecurityServicesRunning contém 2 = HVCI ligado
Get-CimInstance -Namespace root\Microsoft\Windows\DeviceGuard -ClassName Win32_DeviceGuard | Select-Object VirtualizationBasedSecurityStatus, SecurityServicesRunning

# Programas que atrapalham abertos agora
Get-Process -Name RTSS, MSIAfterburner, Overwolf, Discord, GameBar -ErrorAction SilentlyContinue | Select-Object Name, Id
```
Monitor em 60 Hz quando deveria ser mais: orientar Configurações > Sistema > Tela > Tela avançada > "Escolher uma taxa de atualização", e cabo DisplayPort.

## 5. Programas de terceiros (tipo D, menu deles)

| Programa | O que fazer | Por quê / fonte |
|---|---|---|
| RivaTuner (RTSS) / MSI Afterburner | Fechar antes de jogar. Limitar FPS pelo jogo, não pelo RTSS. Nunca usar "modo stealth". | Desde 25/11/2026 o Vanguard bloqueia o hook do RTSS (`RTSSHooks64.dll`) e o FPS oscila. Guru3D 25/11/2026 (relato); WindowsDigitals 29/11/2026 (secundária). A Riot já citava RivaTuner como app que atrapalha (@RiotSupport, 24/11/2022). Fechar: `Stop-Process -Name RTSS, MSIAfterburner -ErrorAction SilentlyContinue` (só com OK do usuário; desfazer = abrir o programa de novo). |
| Discord | Configurações > Sobreposição do jogo > desligar. Conferir a tecla de push-to-talk do Discord x C da voz do LoL. | Lista de overlays da Riot (20/05/2026). Overlay quebra o modo flip em sem bordas (erikmcclure.com, 29/03/2025). |
| Overwolf | Não abrir junto se não usa app de LoL nele. | Lista da Riot. |
| Xbox Game Bar | Ver 3.1. | Lista da Riot. |
| AMD Adrenalin | No perfil do LoL: Radeon Chill desligado, Enhanced Sync desligado. Overlay de métricas desligado. Anti-Lag: neutro (testar; desligar se travar). | Chill segura FPS. Enhanced Sync: relato de tela preta no LoL em RX 5000 (2020, anedota). Overlay de métricas + Game Bar: travamento listado nas notas do driver AMD. |
| NVIDIA | Overlay desligado se não usa. Sem ajuste específico de LoL com evidência. | Lista da Riot (ShadowPlay). |
| FreeSync/G-Sync | Se o usuário odeia tearing: limite 144 no jogo, ou poucos FPS abaixo da taxa pelo limitador do DRIVER (nunca RTSS). | LoL só tem limites fixos. |
| Mouse | Taxa de polling 1000 Hz no software do mouse. Não copiar DPI de pro. | Guias (2025–2026). |

## 6. Nunca fazer nem sugerir (tipo E)

| Item | Motivo |
|---|---|
| Desligar VBS / HVCI / Integridade da memória | O Vanguard pode exigir (VAN: RESTRICTION; Riot Support "Vanguard Security Requirements", 31/05/2026). Custo medido em outros jogos: 0 a 6%. Manter ligado. Se o jogo pedir para ligar: Segurança do Windows > Segurança do dispositivo > Isolamento de núcleo > Integridade da memória (usuário faz). |
| Mexer no início do Vanguard (vgk) ou em "Vanguard sob demanda" por registro | Fontes discordam; o Vanguard bloqueia interação não autorizada (Riot Vanguard FAQ, 02/06/2026). |
| RTSS em modo stealth, esconder programas do Vanguard | Contornar medida técnica (ToS Riot §7). |
| Process Lasso, prioridade/afinidade do processo, "FPS booster", otimizador que injeta | Sem ganho medido; o Vanguard bloqueia handles/hooks no processo (Riot, 22/08/2024). |
| Apagar cache, logs ou arquivos do jogo "para ganhar FPS" | Sem fonte nem medição. Pode forçar reparo/download. |
| Limpador de registro, MPO por registro, HAGS "para ganhar FPS" | Folclore ou resultado misto; HAGS e MPO pedem admin e reinício. Só se o usuário insistir, com teste antes/depois. |
| ReShade, filtros injetados | Não roda com o Vanguard; zona de risco (risco-de-ban.md). |
| Chaves "mágicas" de game.cfg | Ver lista em arquivos-e-nuvem.md. |
| Resolução/proporção fora do menu | risco-de-ban.md (cinza alto). |

## 7. Rede (só orientar)
Cabo em vez de Wi-Fi; fechar downloads, streams e torrents durante a partida; não usar VPN (pode dar erro VAN 57). Fonte: Riot Support, Basic Connections Troubleshooting (02/06/2026). Otimizadores de rota pagos (ExitLag e similares): só fontes dos próprios vendedores dizem que são seguros; não recomendar por padrão.
