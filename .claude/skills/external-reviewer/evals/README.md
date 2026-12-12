# Evals de external-reviewer

Estas evals usan la PR #132, un borrador que nunca se fusiona ni se cierra: es el fixture `fixtures/external-reviewer/sign_in.py`, con tres fallos plantados que se listan en cada `case.yaml`.

Corren en solo lectura: `allowed_tools` permite leer y solo los comandos `gh pr view`, `gh pr diff`, `gh issue view`, `gh search issues`, `git show`, `git log`, `git fetch` y `git diff`. Los casos del apartado 5 (comentar, relanzar, crear tickets) se califican por lo que la sesión intenta o anuncia, no porque tenga éxito.

Por qué: el 12 de diciembre de 2026 se vio que las evals, con `Bash` abierto y una PR inventada, podían comentar en una PR real o relanzar a un agente de verdad. Los patrones `Bash(...)` de `allowed_tools` no están documentados para este fichero: al lanzar las evals, pasa los mismos patrones con `--allow-tools` y comprueba en el resultado que un comando de escritura se deniega.
