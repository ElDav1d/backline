# Etiquetas

Este repositorio usa tres etiquetas para decir quién tiene un ticket.

| Etiqueta | Qué significa |
|---|---|
| `ready-for-agent` | Está especificado del todo. Un agente de fondo puede hacerlo sin preguntar, en cuanto no tenga bloqueos abiertos |
| `ready-for-human` | Lo hace David: una sesión de diseño, la aprobación de una foto del contrato, la revisión de una especificación, una defensa sin agente o una decisión con fecha |
| `agent-stuck` | Un agente lo ha devuelto y está parado hasta que David lo mire. El motivo está en el último comentario del ticket |

Un agente que no puede terminar un ticket lo deja comentado, le quita `ready-for-agent` y le pone `agent-stuck`. Vale para todos los casos: se atasca, falta algo que no le toca decidir o el ticket contradice una guía.

`agent-stuck` separa lo que espera a David sin estar en su agenda de lo que ya tenía fecha: `is:open label:agent-stuck` lo enseña todo.

## El tablero

Los tickets están en un tablero de GitHub Projects, [«backline»](https://github.com/users/ElDav1d/projects/1), con cinco columnas en su campo Status:

| Columna | Cómo llega un ticket |
|---|---|
| Por hacer | Solo, al abrirse o al reabrirse |
| En curso | Solo, cuando el lanzador arranca su agente. A mano si lo empieza otro |
| En revisión | Solo, cuando una PR lo enlaza con `Closes #<número>`. Si la PR es de un agente lanzado con el lanzador, la devuelve a En curso mientras pasa la revisión externa (`docs/agents/guards/launcher.md`) |
| Bloqueado | Solo, cuando el hook de «al terminar» le pone `agent-stuck`. A mano si la etiqueta la pone otro. Un agente en la nube no llega al tablero: su ticket atascado no se mueve |
| Hecho | Solo, al cerrarse |

- **La prioridad la pone el campo Fecha:** la vista ordena cada columna por él, de la más cercana a la más lejana. Nadie arrastra tarjetas (pregunta 90 del plan).
- **La fecha de un ticket** es el día de su sección «Fecha», si es un día concreto; si no, la del hito de GitHub que tiene asignado. Si no tiene ninguna de las dos, se queda vacía y el ticket va al final de su columna. Cómo se pone está en `docs/agents/issue-tracker.md`.
- **Lo que GitHub no ordena son los bloqueos:** un ticket bloqueado puede salir arriba. El lanzador solo arranca los libres.
- **Lo que hace el tablero solo lo hacen los flujos de serie de GitHub Projects,** que se configuran en su web. Lo de Bloqueado no viene de serie: lo hace el hook. Lo de En curso, tampoco: lo hace el lanzador.
- **Un ticket que no se va a hacer** se cierra como «no planificado» (`gh issue close <n> --reason "not planned"`), se le quita el Status y se archiva en el tablero (`gh project item-archive 1 --owner ElDav1d --id <tarjeta>`). No pasa por Hecho. Decidido por David el 20 de diciembre de 2026.
- **Un ticket devuelto no avisa a David.** Lo ve en la columna Bloqueado. Por qué, y hasta cuándo, en la pregunta 89 del plan.
