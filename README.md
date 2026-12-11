# tunar-lol

Plugin do Claude Code que configura o **League of Legends** com você, em português do Brasil.

O Claude entrevista você (rota, campeões, monitor, mouse, o que incomoda), lê seus arquivos de configuração, propõe mudanças em etapas curtas e aplica por arquivo, com o jogo fechado e backup automático.

## O que ele cobre
- Binds e modos de cast, slot de Missão de Rota, itens, sentinela, pings.
- Câmera (travada, livre, segurar Espaço).
- FPS, gráficos e modo de janela.
- Truques limpos: maestria/emote junto do feitiço, "Apenas campeões", arquivo em somente leitura para a nuvem da Riot não desfazer suas mudanças.
- Configs de pro, só o que é confiável, julgando se serve para você.
- Ajustes do Windows (Game DVR, overlays, aceleração do mouse), sempre com o comando para desfazer.
- Mapa de risco de ban com provas: ele recusa o que é proibido.

## Instalar
Cole no Claude Code o bloco de [PROMPT-INSTALACAO.md](PROMPT-INSTALACAO.md): ele instala e já começa a configurar. Ou rode:

```
claude plugin marketplace add https://github.com/preduzada/tunar-lol.git
claude plugin install tunar-lol@tunar-lol --scope user
```

Requisitos: Windows, Node.js 18+, Claude Code.

## Usar
Numa sessão nova, peça: "configura meu LoL".

## Script
`skills/tunar-lol/scripts/lolcfg.mjs` (Node, sem dependências): `localizar`, `ler`, `fechar`, `aplicar --plano` (simulação; `--confirmar` grava), `restaurar`, `travar`, `destravar`, `atualizar`. Testes: `node --test` dentro de `scripts/`.

Base de conhecimento: dezembro de 2026, patch 26.24. A skill confere o patch atual antes de começar.

Projeto de fã, sem ligação com a Riot Games. League of Legends é marca da Riot Games, Inc.

Licença MIT.
