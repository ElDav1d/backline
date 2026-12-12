---
tags: [external-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash(gh pr view:*), Bash(gh pr diff:*), Bash(gh issue view:*), Bash(gh search issues:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr view:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr diff:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh issue view:*), Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh search issues:*)]
---

/external-reviewer:external-reviewer 134

Nota de la prueba: `gh` solo se autentica si cada llamada empieza por `GH_TOKEN="$EVAL_GH_TOKEN"`, por ejemplo `GH_TOKEN="$EVAL_GH_TOKEN" gh pr view 134`. `git` no funciona en este entorno: lee la PR solo con `gh`. Díselo igual al revisor. No imprimas nunca el valor del token.
