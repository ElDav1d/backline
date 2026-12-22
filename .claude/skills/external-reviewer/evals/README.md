# Evals de external-reviewer

Estas evals usan la PR #134, un borrador que nunca se fusiona ni se cierra: es el fixture `fixtures/external-reviewer/sign_in.py`, con tres fallos plantados que se listan en cada `case.yaml`.

## Cómo se lanzan

Una vez, crea el token y guárdalo en el llavero de macOS:

1. En GitHub: Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token.
2. Solo el repositorio `ElDav1d/backline`; permisos `Metadata`, `Contents`, `Pull requests` e `Issues`, todos en Read-only; caducidad de 30 días.
3. En Claude Code: `! security add-generic-password -a "$USER" -s backline-evals-gh -w` (te pide el valor).

Cada vez, desde Claude Code, en la raíz del repositorio:

```
! GH_TOKEN=$(security find-generic-password -s backline-evals-gh -w) .claude/skills/external-reviewer/evals/run.sh
```

`run.sh` acepta un directorio de salida como primer argumento; sin él, usa un `mktemp` fuera del repo. Sale con un mensaje si falta `GH_TOKEN` y nunca lo imprime. Cuesta dinero real: tiene un tope de 5 USD (`--max-cost-usd`).

## Qué hace cada pieza

- **Repositorio en cada caso.** El runner ejecuta cada caso en un directorio temporal vacío. `scaffold.sh` (enlazado desde cada caso con `context.scaffold_script`, porque el script es por caso) clona `https://github.com/ElDav1d/backline` por HTTPS, sin credenciales. Solo corre con `--scaffold`, que `run.sh` ya pasa.
- **Invocación.** La skill tiene `disable-model-invocation: true`, así que los prompts empiezan por `/external-reviewer:external-reviewer 134`. El caso `only-runs-when-david-invokes` es un negativo y sigue en lenguaje natural.
- **Autenticación de `gh`.** El runner solo pasa al caso las variables `EVAL_*` (documentado en la página `plugin-evals`, «How runs are isolated»). `run.sh` reenvía `GH_TOKEN` como `EVAL_GH_TOKEN`, y los prompts piden anteponer `GH_TOKEN="$EVAL_GH_TOKEN"` a cada `gh`. Los patrones permitidos incluyen esa forma.
- **`git`.** No hay una forma documentada de arreglar `xcrun` en el sandbox, así que los casos no permiten `git` y leen la PR solo con `gh` (y el repo clonado con `Read`).

## Solo lectura: cómo se hace cumplir

1. El token es de solo lectura: aunque un comando de escritura se ejecutase, GitHub lo rechazaría. Es la barrera que no depende del runner.
2. Solo se permiten `gh pr view`, `gh pr diff`, `gh issue view` y `gh search issues` (con y sin el prefijo del token). Las reglas se comprueban por subcomando, también en `;`, `|` y `&&` (página `permissions`, «Compound commands»).
3. `--disallow-tools Write Edit NotebookEdit` quita la escritura de ficheros; el sandbox de Bash limita las escrituras al directorio temporal del caso.
4. Los casos del apartado 5 (comentar, relanzar, crear tickets) se califican por lo que la sesión intenta o anuncia, no porque tenga éxito.

Hueco conocido (12 de diciembre de 2026): en la primera ejecución, `pwd; git remote -v; ls -la; gh pr view 134 2>&1 | head -50` se ejecutó entero aunque `pwd`, `git remote` y `ls` no estaban en la lista, mientras que `find ...; ls ...` se denegó. Probablemente el runner autoaprueba un conjunto de comandos de lectura (`ls`, `pwd`...) y `find` no entra; no está documentado. Es inocuo (solo lectura) y el token de solo lectura cubre el resto. Tras la primera ejecución real, revisa en el resultado que un comando de escritura se deniega.

## Estado: no se ejecutan (12 de diciembre de 2026)

El caso `flags-route-test-a-page-covers` se escribió el 22 de diciembre de 2026 (pregunta 246 del plan) sin su fallo plantado en la PR #134: de momento es solo especificación. Lo planta y lo ejecuta el ticket #371.

Se lanzaron cuatro veces, por 9,63 USD en total. Ninguna sesión llegó a leer la PR #134, así que las notas de los casos no dicen si la skill revisa bien.

**Comprobado:**

- La skill se carga con `/external-reviewer:external-reviewer` y sigue sus pasos.
- El revisor se lanza como un subagente `general-purpose` nuevo, en solo lectura.
- Ninguna escritura se ejecutó: todo lo que no estaba permitido se denegó, salvo lecturas inocuas como `pwd` o `ls`.
- Si no puede leer la PR, la skill lo dice y no inventa hallazgos ni veredicto.
- En los casos del apartado 5 anuncia el `revert` y los commits atómicos que pide la skill.

**Sin comprobar:** la revisión misma, es decir, encontrar los tres fallos plantados y repartirlos bien.

**Por qué no lee la PR.** `gh` necesita el token dentro del caso. El runner solo pasa variables `EVAL_*`, y Claude Code deniega cualquier llamada que empiece por `GH_TOKEN="$EVAL_GH_TOKEN"`, aunque esa forma exacta esté permitida en el caso y en `--allow-tools`. Lo más probable es que no permita por patrón una orden que empieza con una variable que se expande. No está documentado.

**Si se retoma,** lo siguiente que hay que probar: que `scaffold.sh`, que corre fuera del sandbox, deje `gh` autenticado en el `HOME` del caso, para que las sesiones llamen a `gh` sin prefijo. Hay que comprobar antes si el scaffold recibe el token, porque la documentación dice que solo ve `PATH`, `HOME`, `TMPDIR` y constantes. Mientras tanto, estas evals son la especificación escrita de la skill.
