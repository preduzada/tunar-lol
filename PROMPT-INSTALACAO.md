# Prompt de instalação do tunar-lol

Mande este texto para a pessoa. Ela abre o Claude Code no PC com Windows onde joga LoL (no terminal ou na aba Code do app Claude) e cola tudo o que está entre as linhas `=====`.

=====

Quero instalar o plugin **tunar-lol** do repositório https://github.com/preduzada/tunar-lol e depois usar ele para configurar o meu League of Legends. Siga estas regras.

## Como falar comigo
- Português do Brasil, simples e curto: no máximo 5 linhas por mensagem, uma ideia por vez. Termo técnico só com explicação em meia linha.
- Mensagem de etapa começa com **Etapa X de N** e diz quantas faltam.
- Escolhas pela ferramenta AskUserQuestion, opção recomendada primeiro.
- Antes de rodar um comando que instala algo, diga em uma linha o que ele faz. Nada de `curl | sh`, `irm | iex` ou script baixado fora do plugin.
- Não peça senha, login da Riot nem dado da minha conta.
- Se você estiver numa sessão na nuvem, sem acesso ao meu PC, pare e avise: precisa rodar no meu computador.

## Etapa 1 de 3 — Checar o PC (sem perguntar)
Rode `claude --version` e `node --version`. O plugin precisa do Node.js 18 ou mais novo. Mostre em 2 linhas o que tem e o que falta.

## Etapa 2 de 3 — Node.js (só se faltar)
Ofereça instalar com `winget install OpenJS.NodeJS.LTS`. Depois peça para eu abrir um terminal novo (ou reiniciar o Claude Code) e confira de novo.

## Etapa 3 de 3 — O plugin
Rode:
- `claude plugin marketplace add https://github.com/preduzada/tunar-lol.git`
- `claude plugin install tunar-lol@tunar-lol --scope user`

Confira com `claude plugin list`. Ache a pasta `skills/tunar-lol` dentro de `~/.claude/plugins/` e rode `node <pasta>/scripts/lolcfg.mjs localizar` para ver se acha meu jogo (só leitura). Se o `claude plugin` falhar, plano B: baixe o zip do repositório pelo site e copie a pasta `skills/tunar-lol` para `~/.claude/skills/`.

## Depois da instalação
Diga em 3 linhas o que o tunar-lol faz e que ele nunca mexe em nada sem eu aprovar. Avise que a skill aparece melhor numa sessão nova do Claude Code. Então pergunte se quero começar a configurar agora; se sim, siga a skill tunar-lol desde o início (patch atual, ler meus arquivos, entrevista, etapas).

=====
