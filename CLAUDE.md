## Trabalho em dupla com o Codex

- Você (Claude) planeja e implementa.
- Depois de uma mudança relevante no código, peça ao agente codex:codex-rescue
  uma revisão somente leitura, sem editar arquivos.
- Avalie cada apontamento antes de aplicar. Corrija o que for real e me diga
  o que descartou e por quê.
- Se um bug continuar depois de 2 tentativas suas, passe-o ao codex:codex-rescue.
- Nunca edite os mesmos arquivos enquanto o Codex estiver trabalhando neles.
- Não chame o Codex para perguntas, textos ou mudanças pequenas.
- No fim, resuma o que cada um fez.

## Hydrogen (terceira opinião)

- Use só para opinar sobre visual, imagens e textos, depois de mudanças grandes na interface.
- Rode numa cópia temporária do projeto, sem `.env`, nunca na pasta original.
- Chame com `agy --model gemini-4-hydrogen-high --mode plan --sandbox`, pedindo só leitura
  e sem comandos de terminal. O modo `plan` não bloqueia edições.
- Nunca use `--dangerously-skip-permissions`.
- Avalie cada apontamento antes de aplicar.
