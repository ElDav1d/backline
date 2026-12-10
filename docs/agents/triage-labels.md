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
| En curso | A mano |
| En revisión | Solo, cuando una PR lo enlaza con `Closes #<número>` |
| Bloqueado | Solo, cuando el hook de «al terminar» le pone `agent-stuck`. A mano si la etiqueta la pone otro |
| Hecho | Solo, al cerrarse |

- **La prioridad es el orden dentro de la columna:** arriba, lo primero. La pone David arrastrando las tarjetas.
- **Lo que hace el tablero solo lo hacen los flujos de serie de GitHub Projects,** que se configuran en su web. Lo de Bloqueado no viene de serie: lo hace el hook.
- **Un ticket devuelto no avisa a David.** Lo ve en la columna Bloqueado. Por qué, y hasta cuándo, en la pregunta 89 del plan.
