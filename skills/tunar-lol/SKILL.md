---
name: tunar-lol
description: Configura e "tuna" o League of Legends do usuário no Windows - binds, modos de cast, câmera, gráficos/FPS, interface, truques limpos (maestria/emote junto do feitiço, somente leitura no PersistedSettings.json), configs de pro adaptadas e ajustes do Windows - entrevistando o jogador, lendo os arquivos dele e aplicando por arquivo com backup, sem risco de ban. Use quando o usuário pedir para configurar, otimizar, tunar ou arrumar o LoL, mudar binds/teclas/atalhos, câmera, FPS, lag, gráficos, copiar config de pro, ou perguntar se algo dá ban no LoL.
---

# tunar-lol

Objetivo: deixar o LoL DESTE usuário do jeito dele. Você entrevista, lê os arquivos dele, propõe em etapas curtas, aplica por arquivo com o jogo fechado e verifica. Nada é copiado de outra pessoa sem julgar se serve para ele.

`SKILL_DIR` = pasta deste SKILL.md. Script: `node SKILL_DIR/scripts/lolcfg.mjs <comando>` (Node 18+). `--ajuda` lista tudo.

## Regras fixas

1. Escreva para o usuário seguindo `references/estilo-tdah.md`. Sempre pt-BR, curto, uma decisão por vez, escolhas por AskUserQuestion (se a ferramenta não existir, numere as opções e peça o número).
2. Risco de ban: antes de propor qualquer item, confira `references/risco-de-ban.md`. Proibido e cinza alto: recuse e diga o motivo em uma linha. Cinza baixo: só com aviso explícito e o usuário aceitando.
3. Nunca aplique com o jogo ou o cliente aberto. O script recusa (saída 2); peça para fechar e tente de novo. Nunca use `--ignorar-processo` na máquina real.
4. Sempre simule antes (`aplicar` sem `--confirmar`), mostre o que muda e só aplique depois do "sim" do usuário. O script faz backup sozinho a cada aplicação.
5. Leia só a pasta `Config` do jogo e, para saber o que sincroniza, `DATA/CFG/defaults/SettingsToPersist.json`. Não leia `lockfile`, `LCULocalPreferences.yaml` nem arquivos do Riot Client (têm token de sessão). Se ler um token sem querer, não repita no chat.
6. Ajustes do Windows (registro, tarefas, apps de inicialização) não são do script: mostre o comando PowerShell de `references/desempenho-windows.md`, diga o que faz e o desfazer, e rode só com o OK do usuário. Peça elevação (UAC) só quando o comando exigir.
7. Não peça senha, login da Riot nem nada da conta. Tudo que importa está nos arquivos locais.
8. Valores marcados "(não confirmado)" nas referências: avise o usuário e peça para ele conferir no jogo depois.

## Fluxo

### 0. Patch atual
Rode `lolcfg.mjs atualizar`. Se o patch for mais novo que 26.24 (data base desta skill: 11/12/2026), avise em uma linha que pode haver bind ou opção nova, e, se tiver busca na web, leia as notas dos patches desde o 26.24 procurando só: teclas, câmera, interface, opções novas, regras novas da Vanguard. Some o que achar ao que sabe; descarte o resto. Sem rede: siga com as referências.

### 1. Achar e ler (só leitura)
`lolcfg.mjs localizar` e depois `lolcfg.mjs ler`. Se não achar, pergunte onde o jogo está instalado e use `--pasta`. Mostre ao usuário em até 6 linhas: onde está, se o arquivo está travado, problemas achados (tecla em dois eventos, JSON diferente do ini, binds sem tecla). Se JSON e ini divergem, o que vale no jogo é o JSON (ver `references/arquivos-e-nuvem.md`).

Se o `PersistedSettings.json` não existir (instalação nova ou reset): peça para o usuário abrir o jogo uma vez, entrar no Practice Tool, mudar qualquer opção, sair e fechar tudo; depois rode `ler` de novo. Sem o JSON, a nuvem pode desfazer os binds.

### 2. Entrevista (AskUserQuestion, no máximo 4 perguntas por vez)
Descubra, sem perguntar o que o arquivo já responde:
- Rota principal e secundária, campeões favoritos.
- Situação: voltando depois de tempo parado / joga sempre; elo aproximado.
- Monitor (Hz, resolução, quantos monitores), mouse (tem botões laterais?), jogo em janela ou tela cheia.
- O que incomoda hoje (câmera, FPS, teclas, lag, nada).
- Quanto quer mudar: pouco (só o essencial) / médio / tudo.
- Hábitos que não quer perder (ex.: "sempre usei Alt para self-cast").
- Se usa perfil de teclas por campeão (opção do 26.8, dentro do jogo). Perfil por campeão pode passar por cima do bind global; se ele usa, avise que a skill mexe só no global e que, com o arquivo travado, perfis novos não salvam.

### 3. Propor em etapas
Ordem padrão (pule o que o usuário não quiser):
1. Desempenho e janela (FPS, VSync, sombras, modo de janela) — `references/desempenho-windows.md`
2. Câmera (travada, livre, segurar Espaço) — `references/binds-e-patch.md`
3. Modo de cast das habilidades e feitiços — `references/binds-e-patch.md`, `references/pros-e-funcoes.md`
4. Itens, sentinela, slot de Missão de Rota, pings
5. Truques limpos (maestria/emote junto do feitiço, Apenas campeões, ping de visão inimiga)
6. Interface e som (avisos, chat, voz)
7. Windows fora do jogo (overlays, Game DVR, aceleração do mouse, otimizações de janela)

Em cada etapa mostre no máximo 5 mudanças, cada uma com: o quê → por quê → "serve para você porque…". Diga também o que descartou e por quê, em uma linha cada. Configs de pro: use só o que `references/pros-e-funcoes.md` marca como confiável e julgue com as regras de lá.

### 4. Aplicar
1. Monte o plano em um arquivo temporário (pasta temp do sistema), formato:
   `{"travar":true,"binds":{"evtCastSpell1":"[q]"},"config":{"General":{"WindowMode":"2"},"Performance":{"FrameCapType":"8"}}}`
   - Binds: nome exato do evento e valor entre colchetes; várias teclas separadas por vírgula; sem tecla = `[<Unbound>]`.
   - Modo de cast e outras seções do Input.ini (Quickbinds, HUDEvents, ShopEvents) vão no campo `"input":{"Quickbinds":{"evtCastSpell1smart":"1"}}`. Use os nomes de chave que já existem no arquivo do usuário (`lolcfg.mjs ler` mostra).
   - Prefira juntar várias etapas aprovadas num só plano para o usuário fechar o jogo uma vez só.
2. `lolcfg.mjs aplicar --plano <arquivo>` (simulação). Mostre o resumo das mudanças.
3. Com o "sim": peça para fechar o jogo e o cliente, rode `lolcfg.mjs aplicar --plano <arquivo> --confirmar`.
4. Confira a saída. Se uma gravação falhar no meio, o script já volta tudo ao backup sozinho e diz isso. Se só a verificação final falhar, rode `lolcfg.mjs restaurar --backup <nome que a saída mostrou>`.
   - O script grava no JSON só o que sincroniza com a nuvem (binds, HUD, chat, som, câmera...). Vídeo e desempenho ficam só no `game.cfg`, que não precisa de trava.

### 5. Depois
- Explique o travamento em 2 linhas: com o arquivo travado, a nuvem da Riot não desfaz as mudanças, mas o que ele mudar pelo menu do jogo também não salva. Para mexer pelo menu: `lolcfg.mjs destravar`, mexe, fecha o jogo, `lolcfg.mjs travar`.
- Peça para ele abrir uma partida de treino e testar. Ajuste o que incomodar com novo plano.
- Termine com um cartão curto: o que mudou (lista), como desfazer (`restaurar`), o que ficou para depois.

## Arquivos de referência
- `references/arquivos-e-nuvem.md` — onde ficam os arquivos, formato, nuvem x somente leitura, tabelas de valores.
- `references/binds-e-patch.md` — eventos, sintaxe, modos de cast, chaves escondidas, mudanças por patch.
- `references/desempenho-windows.md` — gráficos, FPS e ajustes do Windows com comandos e desfazer.
- `references/risco-de-ban.md` — permitido, cinza e proibido, com provas.
- `references/pros-e-funcoes.md` — configs de pro confiáveis, motivos, pacotes por rota e estilo.
- `references/estilo-tdah.md` — como falar com o usuário.
