# Etiquetas

Este repositorio usa tres etiquetas para decir quién tiene un ticket.

| Etiqueta | Qué significa |
|---|---|
| `ready-for-agent` | Está especificado del todo. Un agente de fondo puede hacerlo sin preguntar, en cuanto no tenga bloqueos abiertos |
| `ready-for-human` | Lo hace David: una sesión de diseño, la aprobación de una foto del contrato, la revisión de una especificación, una defensa sin agente o una decisión con fecha |
| `agent-stuck` | Un agente lo ha devuelto y está parado hasta que David lo mire. El motivo está en el último comentario del ticket |

Un agente que no puede terminar un ticket lo deja comentado, le quita `ready-for-agent` y le pone `agent-stuck`. Vale para todos los casos: se atasca, falta algo que no le toca decidir o el ticket contradice una guía.

`agent-stuck` separa lo que espera a David sin estar en su agenda de lo que ya tenía fecha: `is:open label:agent-stuck` lo enseña todo.
