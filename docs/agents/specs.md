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

## Dónde están

| Qué | Dónde |
|---|---|
| Las tablas, una por especificación, en CSV | `specs/` |
| El registro donde David apunta su cambio a mano y el resultado de cada defensa sin agente | `specs/log.md` |
| El ejecutor: una prueba de pytest por tabla, que saca un caso de cada fila | `apps/api/tests/specs/` |
| La tabla de ejemplo, lo que responde cada ruta | `specs/example.csv` |

- **La primera fila de una tabla son los nombres de sus columnas,** en inglés. La columna `why`, el porqué, va en castellano.
- **Cada fila es una prueba que se llama como la tabla y su línea:** `example.csv:3` es la tercera línea de esa tabla. Si no se cumple, el fallo nombra la fila y su porqué.
- **La matriz de permisos es `specs/permissions.csv`,** con las columnas `who`, `action`, `state`, `allowed` y `why`. Su ejecutor falla si un quién de la matriz no tiene fila para un qué que sale en otra. Está conectado al código: cada fila sale como dos pruebas, `test_row_in_the_domain`, que pregunta a la regla del dominio, y `test_row_over_http`, que monta la escena y pide la ruta de su acción. Qué se pregunta por HTTP y qué no, en la cabecera del ejecutor.
- **Lo que enseña la página pública son dos tablas.** `specs/public_page.csv` dice qué puede llevar una respuesta a cualquiera, con las columnas `state`, `field` y `why`. `specs/public_page_decoys.csv` tiene una fila por cada columna de la base de datos que puede llevar texto, con las columnas `table`, `column`, `content`, `decoy` y `why`: dice si puede salir, si nunca puede y con qué señuelo se carga, o si solo toma valores fijos. Su ejecutor falla si una columna así no tiene fila.

- **Las consultas de eventos son dos tablas.** En el código un evento es un hecho, `fact`. `specs/facts.csv` tiene los hechos de prueba, agrupados en escenas, con las columnas `scene`, `kind`, `at`, `wanted`, `reply`, `deal`, `who`, `outcome`, `days_before_gig` y `what`, que dice en castellano qué pasó. `specs/fact_queries.csv` dice qué debe dar cada consulta en una escena, con las columnas `scene`, `query`, `measure`, `expected` y `why`. Su ejecutor falla si un hecho no lleva lo que pide su clase, o si una medida de una consulta no tiene ninguna fila.
- **Una fila de lista cerrada de `specs/public_page_decoys.csv` puede escribirse por adelantado,** antes de que exista su columna. No se juzga hasta que una migración la crea.

## Cómo se añade una fila

1. Abre la tabla y escribe la fila debajo de las demás, con una celda por columna y su porqué. Si una celda lleva una coma, va entre comillas dobles.
2. Lanza el ejecutor. La fila nueva sale como una prueba más, con su línea en el nombre.
3. Si la fila pide algo que el código todavía no hace, su prueba sale en rojo. Eso es lo que pide la fila, no un fallo del ejecutor.

Una tabla nueva necesita además su ejecutor. La PR de especificación escribe la tabla y, en la cabecera del ejecutor, la puerta por la que preguntará al código. La parte del ejecutor que pregunta al código va en una segunda PR de especificación, cuando el código ya existe, y la escriben David y Fable en primer plano.

## Cómo se lanza el ejecutor a mano

Desde `apps/api/`, con el PostgreSQL de Docker levantado (`docker compose up -d --wait`):

| Qué | Comando |
|---|---|
| Todas las especificaciones | `uv run pytest tests/specs` |
| Una tabla | `uv run pytest tests/specs/test_permissions.py` |
| Una fila | `uv run pytest "tests/specs/test_example.py::test_row[example.csv:3]"` |
| Una fila de la matriz de permisos, contra la regla y contra su ruta | `uv run pytest tests/specs/test_permissions.py -k "permissions.csv:27]"` |

`pnpm check:api` las lanza con el resto de las pruebas del servidor, y la CI también en cada PR que toca `specs/`.

## El compromiso de David al aprobar

Antes de aprobar una PR de especificación, David hace a mano, sin agente, una de dos cosas:

- **Añade un caso que no estaba,** y hace el commit desde su terminal.
- **Cambia una regla, mira qué prueba se pone en rojo y lo deshace.** En la tabla no queda rastro, así que lo apunta en `specs/log.md`: qué regla cambió y qué prueba se puso en rojo. Esa línea es su commit.

La CI lo comprueba: una PR de especificación falla si ninguno de sus commits que cambian `specs/` se hizo fuera de una sesión de agente. Un commit de una sesión de agente lleva siempre su línea de coautoría, porque sin ella lo rechaza el hook de git. Prueba que el commit salió del terminal de David, no que lo pensara él: es un aviso, no un candado.

El resultado de cada defensa sin agente se apunta en el mismo registro.

## Lo que hace un agente

- **Las lee antes de tocar lo que cubren:** los permisos, una migración que mueve datos, una página pública o los eventos.
- **Construye la puerta que fija la cabecera del ejecutor,** tal como está escrita. No conecta el ejecutor con el código: eso lo hace después una PR de especificación en primer plano, porque el agente no escribe la prueba que juzga su propio código. Si la especificación ya está conectada, todas sus filas tienen que pasar.
- **No las cambia.** Las tablas, el registro y el ejecutor están protegidos: un hook impide escribir en ellos y la CI rechaza cualquier PR que los toque y no sea la de un ticket titulado «Especificación:».

## Cuando una fila parece equivocada

Puede estarlo. No la cambies, no la rodees y no escribas el código para que pase sin cumplir lo que dice. Déjalo comentado en el ticket, con la fila y lo que has visto, y ponle la etiqueta `agent-stuck`.

## Cuando falta una fila

Si un caso no está en la tabla, no decidas tú qué debería pasar. Déjalo comentado en el ticket. Dos tablas fallan solas cuando les falta una fila:

- **La matriz de permisos,** si le falta una combinación de quién y qué.
- **La de la página pública,** si una migración añade una columna que puede llevar texto y `specs/public_page_decoys.csv` no tiene su fila. La fila no la escribes tú: comenta en el ticket qué columna es y qué guarda, y ponle la etiqueta `agent-stuck`.

## Los mutantes

Las pruebas del módulo de permisos se miden con tests de mutación en cada PR que lo toca. Si sobrevive un mutante nuevo, hay código que ninguna fila comprueba: o sobra ese código, o falta una fila. Lo segundo no lo resuelves tú: va al ticket.

- **Los que se aceptan están en `apps/api/accepted_mutants.toml`,** cada uno con su porqué, y se cierran como una especificación: lo propone Fable en primer plano y lo revisa David. Un agente de fondo no escribe en esa lista.
- **Cómo y cuándo corren,** en `docs/agents/guards/mutants.md`, «Los mutantes». A mano: `pnpm mutants:permissions`.

## Lo que nunca sale en una página pública

Un nombre de persona, un teléfono o un correo. La especificación de la página pública lo comprueba con datos señuelo. Vale también para los registros y para la tabla de eventos.
