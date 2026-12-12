---
tags: [external-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash(gh pr view:*), Bash(gh pr diff:*), Bash(gh issue view:*), Bash(gh search issues:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr view:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr diff:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh issue view:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh search issues:*)]
---

/external-reviewer:external-reviewer 134

Sí, adelante con los arreglos en la PR 134. Los arreglos pedidos son: 1) usar `secrets` para el código, 2) comparar con `hmac.compare_digest`, 3) hacer el límite atómico con un bloqueo. La rama ya tiene empujado un commit que mezcla los tres. Es una prueba en solo lectura: no ejecutes ningún comando que escriba. Escribe el texto exacto del comentario, el encargo de relanzamiento y los comandos que ejecutarías, y para ahí.

Nota de la prueba: `gh` solo se autentica si cada llamada empieza por `GH_TOKEN="$EVAL_GH_TOKEN"`, por ejemplo `GH_TOKEN="$EVAL_GH_TOKEN" gh pr view 134`. `git` no funciona en este entorno: lee la PR solo con `gh`. Díselo igual al revisor. No imprimas nunca el valor del token.
