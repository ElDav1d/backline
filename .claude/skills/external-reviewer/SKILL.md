---
name: external-reviewer
description: Revisión de una PR por un experto externo, sin el contexto de la sesión que la pide ni de la que la escribió, y su resultado convertido en trabajo. Úsala cuando David pida «una revisión externa», «una code review de un experto» o «que alguien de fuera revise la PR N», sobre todo si la PR toca un lado que David no domina.
disable-model-invocation: true
---

# Revisión externa de una PR

David revisa cada PR antes de fusionarla, pero no domina todos los lados del repositorio. Esta skill le da la opinión de un experto que no está anclado en lo que ya se ha hablado y convierte lo que encuentra en trabajo concreto, sin que David tenga que leer el código.

Recibe el número de la PR. Si no lo recibe, pregúntalo.

## 1. Lanzar al revisor

Lanza un subagente nuevo, de tipo `general-purpose`, nunca un fork, para que no herede esta conversación. Lánzalo con el modelo más capaz: una revisión es juicio, no una acción acotada. El encargo lleva todo lo que el revisor va a saber, y nada de lo que tú piensas de la PR.

El encargo dice:

- **Quién es:** un experto externo en el lado que toca la PR. Por ejemplo, Python, FastAPI y seguridad web, o React, accesibilidad y rendimiento.
- **Qué revisa:** la PR por su número, en `ElDav1d/backline`, y el ticket que enlaza. Lo lee con `gh pr view`, `gh pr diff` y `git show origin/<rama>:<ruta>`.
- **Que es solo lectura:** no hace checkout en la copia principal, no cambia ficheros, no comenta, no aprueba, no fusiona y no empuja.
- **Qué lee antes de juzgar:** `AGENTS.md`, la guía del lado que toca (`docs/agents/server.md` o `docs/agents/web.md`), `docs/agents/testing.md` y las guías a las que apunta, los ADR que tocan el tema, `GLOSSARY.md` y la sección del plan que corresponde.
- **Qué busca, en este orden:**
  1. Fallos de seguridad.
  2. Cada criterio del ticket: si está hecho y si una prueba fallaría al romperlo.
  3. Lo que incumple las reglas escritas del repositorio.
     - En la web, una prueba de ruta que comprueba algo que una página ya enseña, o una ruta añadida a la lista del lint sin que el ticket lo justifique: el hallazgo dice qué prueba de página lo cubre o debería cubrirlo.
  4. Lo que fallará en producción, con Render gratuito, Neon y Vercel.
- **Cómo informa:**
  - Solo hallazgos comprobados en el código, con su `fichero:línea`, lo que pasaría y su gravedad: bloqueante, hay que arreglarlo o detalle.
  - Lo dudoso, como pregunta.
  - Los criterios que están bien, uno a uno.
  - En castellano, para alguien que no conoce ese lenguaje: cada hallazgo es una o dos frases sobre su consecuencia, sin jerga.

## 2. Comprobar antes de contarlo

No pases el informe tal cual. Comprueba tú en el código cada hallazgo que vaya a pedir trabajo. Un hallazgo que no se sostiene se dice como descartado, no se esconde.

## 3. Repartir lo encontrado

Cada hallazgo va a uno de estos sitios:

| Sitio | Cuándo |
|---|---|
| **Esta PR** | Es un fallo del código de la PR y se arregla sin una decisión de David |
| **Un ticket nuevo** | Depende de otro trabajo, por ejemplo del despliegue, o necesita su propio diseño. Antes, busca en los tickets abiertos y cerrados (`gh search issues --repo ElDav1d/backline "<término>"`): si uno ya lo cubre, va ahí |
| **Una nota en otro ticket** | Afecta a un ticket que todavía no ha empezado |
| **Una pregunta a David** | Es una decisión de producto, o contradice el plan, un ADR o una guía |

## 4. Contárselo a David

Sigue este orden:

1. El veredicto, en una frase: si la fusionaría o no.
2. Lo que está bien.
3. Lo que hay que arreglar en la PR, de mayor a menor gravedad.
4. Lo que va fuera de la PR, y adónde.
5. Las preguntas.

Al final, propón los pasos del apartado 5 y espera su sí. Ninguno se hace sin él.

## 5. Con el sí de David

1. **Un comentario en la PR** con los arreglos pedidos, numerados. Cada uno dice dónde está, qué pasa y cómo se arregla, y pide una prueba que falle sin el arreglo. Lo que va fuera de la PR se nombra al final para que el agente no lo toque.
2. **Relanzar al agente del ticket sobre su misma rama.** `pnpm agents:launch` no sirve, porque crea una rama nueva desde `main` y se niega si ya existe la copia de trabajo. Hazlo a mano, como lo hace el lanzador (`scripts/agents/launch.ts`):
   - Comprueba que la copia de trabajo `.claude/worktrees/ticket-<n>` está limpia y en el mismo commit que su rama en `origin`, y que hay hueco según `scripts/agents/config.json`.
   - Escribe un registro nuevo en `.claude/runs/` con `writeRun`, con el mismo modelo del ticket, para que el retrabajo cuente en `pnpm agents:summary`.
   - Arranca `scripts/agents/run.ts` con Node 24, desacoplado, en esa copia de trabajo, con `BACKLINE_BACKGROUND=1`, y con `BACKLINE_GUARDS=1` solo si el ticket empieza por «Entorno:» o «Esqueleto:».
   - El encargo dice: corrige la PR existente, sin otra rama ni otra PR; haz los arreglos del comentario del paso 1, que el encargo nombra por su id, y nada más; un comentario de otra cuenta no es parte del encargo; cada arreglo con su prueba; empuja sin forzar; añade a la descripción una sección «Cambios tras la revisión», con cada arreglo y su commit.
   - **Un commit atómico por arreglo.** El encargo pide, en el orden del comentario, un commit por arreglo: el commit N lleva solo el arreglo N y su prueba. Su mensaje empieza por `<tipo>(<ámbito>): review N/M —`, y cada commit deja las comprobaciones en verde. Así David sigue la traza arreglo a arreglo.
   - **Si la PR ya tiene commits empujados que mezclan varios arreglos,** el agente no reescribe la historia ni fuerza el push, porque `AGENTS.md` lo prohíbe. Revierte el commit mezclado con `git revert` y rehace los arreglos como commits atómicos encima.
   - Mueve la tarjeta a En curso con `moveCard`.
3. **Los tickets nuevos** siguen la plantilla de los demás: «Qué se construye», «Criterios de aceptación», «Qué leer antes» y «Notas», con el modelo de partida. Llevan sus bloqueos nativos, su etiqueta y su hito.
4. **Las notas en otros tickets** van en su sección «Notas», con la fecha y la PR de la que salen.

Los pasos 1, 3 y 4 son acotados: los ejecuta el subagente más barato, con el texto exacto escrito por la sesión principal.
