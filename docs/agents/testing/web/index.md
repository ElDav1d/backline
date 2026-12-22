# Las pruebas de la web: guía completa

Cómo se escribe la prueba de una página en este repositorio. No hace falta leerla entera: abre la página que toca lo que vas a hacer.

Las reglas vienen de un método de pruebas de otro repositorio, rehecho para este stack y para el enrutado de Next. Son convenciones: hay otras formas válidas de hacer cada cosa, y aquí se hace de esta.

## Qué cubre

| Qué se prueba | Con qué | Qué páginas le aplican |
|---|---|---|
| Una página, como la usa una persona: entra en su dirección, encuentra unas cosas, hace otras y espera un resultado | Vitest, Testing Library y la red simulada con MSW, pintando la página de su carpeta | Todas |
| Una ruta, el `route.ts` de una carpeta: no pinta nada, devuelve una imagen o hace algo | Vitest y la red simulada con MSW, haciéndole la petición y mirando lo que devuelve | [patterns/test-route.md](patterns/test-route.md) |
| Un componente UI del paquete | Pruebas unitarias y, además, una historia por estado con su prueba de interacción y su comprobación de accesibilidad. Se escriben al llegar al paquete |
| Un componente UI en el `ui/` de su recorrido | Ninguna: lo cubre la prueba de la página | [ui-component-unit-tests.md](ui-component-unit-tests.md) |
| Una vista | Una historia por estado. Sin pruebas unitarias: la cubre la prueba de la página | [ui-component-unit-tests.md](ui-component-unit-tests.md) |
| El modelo | Ninguna prueba propia: lo cubre la prueba de la página | [model-unit-tests.md](model-unit-tests.md) |

## Antes de afirmar una convención

Antes de decir que algo «es» o «no es» la convención de pruebas de este repositorio, abre esta guía y sigue sus enlaces. No la deduzcas de las pruebas que ya existen. Si después de leerla no hay nada que aplique, dilo así: es una convención sin escribir, no una regla que falte.

## Tabla de contenidos

| Sección | Página | Qué dice | Estado |
|---|---|---|---|
| Filosofía | [philosophy.md](philosophy.md) | De fuera adentro, qué se simula y qué no, y el ciclo a nivel de página | Escrita |
| Reglas de estilo | [style-rules/index.md](style-rules/index.md) | La tabla de las diez reglas | Escrita |
| | [style-rules/structure.md](style-rules/structure.md) | Estructura plana, nombres y las tres partes de una prueba | Escrita |
| | [style-rules/queries.md](style-rules/queries.md) | Cómo se localiza un elemento | Escrita |
| | [style-rules/one-behavior.md](style-rules/one-behavior.md) | Un comportamiento por prueba | Escrita |
| | [style-rules/hardcoded-values.md](style-rules/hardcoded-values.md) | Valores escritos a mano, nunca constantes | Escrita |
| | [style-rules/comments.md](style-rules/comments.md) | Comentarios solo para el porqué | Escrita |
| | [style-rules/assertion-syntax.md](style-rules/assertion-syntax.md) | Qué comparador se usa para cada cosa | Escrita |
| | [style-rules/async-waitfor.md](style-rules/async-waitfor.md) | Cómo se espera | Escrita |
| | [style-rules/mock-restore.md](style-rules/mock-restore.md) | Espías, dobles y limpieza | Escrita |
| Los componentes UI | [ui-component-unit-tests.md](ui-component-unit-tests.md) | El ciclo de un componente UI, sus pruebas unitarias, el reparto con sus historias, y por qué una vista o un componente de `ui/` no las tiene | Escrita |
| El modelo | [model-unit-tests.md](model-unit-tests.md) | Por qué el modelo no tiene pruebas unitarias | Escrita |
| Organización | [file-organization/index.md](file-organization/index.md) | Dónde vive cada fichero de prueba, cómo se llama y la tabla de las rutas de hoy | Escrita |
| | [file-organization/split-when.md](file-organization/split-when.md) | Cuándo se parte un fichero | Escrita |
| Patrones | [patterns/index.md](patterns/index.md) | La tabla de patrones y dónde va cada cosa | Escrita |
| | [patterns/api-mocks.md](patterns/api-mocks.md) | `mocks.ts`, `handlers.ts` y las variantes de red en funciones `with…()` | Escrita |
| | [patterns/interaction-helpers.md](patterns/interaction-helpers.md) | `helpers.ts`: lo que hace la persona | Escrita |
| | [patterns/test-initial-render.md](patterns/test-initial-render.md) | Lo que se ve al abrir la página | Escrita |
| | [patterns/test-error-state.md](patterns/test-error-state.md) | Cuando la API falla o no hay conexión | Escrita |
| | [patterns/test-loading-state.md](patterns/test-loading-state.md) | Mientras se espera | Escrita |
| | [patterns/test-filtering.md](patterns/test-filtering.md) | Cargar, filtrar y comprobar | Escrita |
| | [patterns/test-navigation.md](patterns/test-navigation.md) | Enlaces y acciones que navegan | Escrita |
| | [patterns/test-aria-validation.md](patterns/test-aria-validation.md) | Roles, errores de formulario y mensajes de estado | Escrita |
| Lo propio de Next.js | [setup/vitest-config.md](setup/vitest-config.md) | Las decisiones de la configuración de Vitest y su porqué | Escrita |
| | [setup/global-setup.md](setup/global-setup.md) | La preparación global y los tres niveles | Escrita |
| | [patterns/setup-tests-file.md](patterns/setup-tests-file.md) | `setupTests.ts`: la preparación de las pruebas de una página | Escrita |
| | [patterns/next-mocks.md](patterns/next-mocks.md) | Los dobles de `next/navigation` y `next/cache` | Escrita |
| | [patterns/test-route.md](patterns/test-route.md) | Cómo se prueba una ruta: la petición, lo que se mira en la respuesta y cómo se mira una imagen | Escrita |
| | [patterns/render.md](patterns/render.md) | Cómo se pinta una página: la que pinta en el navegador, la pública que pide su dato en el servidor y la que lee parámetros de la dirección | Escrita |
| Referencia | [checklist.md](checklist.md) | La lista de antes de escribir una prueba | Escrita |
| | [commands.md](commands.md) | Los comandos, el flujo en diez pasos, el paso a paso de la primera prueba y la depuración | Escrita |

Una página pendiente no es libertad para improvisar. Si tu ticket necesita lo que diría una de ellas, déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
