# Las especificaciones

Qué son las especificaciones ejecutables y qué hace un agente con ellas. El razonamiento está en `docs/discovery/05-plan.md`, sección «Regla de aprendizaje».

## Qué son

Son tablas de datos, no código. Cada fila es un caso, y un ejecutor saca una prueba de cada fila.

| Especificación | Qué es una fila |
|---|---|
| La matriz de permisos | Quién, qué quiere hacer, en qué estado está la cosa, si se le deja o no, y por qué |
| Las migraciones con datos | Los datos de antes, los de después y los de después de volver atrás |
| Lo que enseña la página pública | Los campos que pueden salir, y unos datos de prueba con un nombre, un teléfono y un correo señuelo |
| Las consultas de eventos | Unos hechos de prueba y el resultado que debe dar cada consulta |

Las decide David, regla a regla, en una sesión de primer plano. Por eso un agente de fondo no las escribe.

## Lo que hace un agente

- **Las lee antes de tocar lo que cubren:** los permisos, una migración que mueve datos, una página pública o los eventos.
- **Hace que el código las cumpla.** Todas las filas tienen que pasar.
- **No las cambia.** La carpeta está protegida: un hook impide escribir en ella y la CI rechaza cualquier PR que la toque y no sea la de un ticket titulado «Especificación:».

## Cuando una fila parece equivocada

Puede estarlo. No la cambies, no la rodees y no escribas el código para que pase sin cumplir lo que dice. Déjalo comentado en el ticket, con la fila y lo que has visto, y ponle la etiqueta `agent-stuck`.

## Cuando falta una fila

Si un caso no está en la tabla, no decidas tú qué debería pasar. La matriz de permisos falla sola si le falta una combinación de quién y qué. En las demás, déjalo comentado en el ticket.

## Los mutantes

Las pruebas del módulo de permisos se miden con tests de mutación en cada PR que lo toca. Si sobrevive un mutante nuevo, hay código que ninguna fila comprueba: o sobra ese código, o falta una fila. Lo segundo no lo resuelves tú: va al ticket.

## Lo que nunca sale en una página pública

Un nombre de persona, un teléfono o un correo. La especificación de la página pública lo comprueba con datos señuelo. Vale también para los registros y para la tabla de eventos.
