# Las pruebas del servidor: guía completa

Cómo se escribe una prueba de la API en este repositorio. No hace falta leerla entera: abre la página que toca lo que vas a hacer.

Cada regla lleva su origen. «Decidido» viene del plan (`docs/discovery/05-plan.md`, «Rastro de la entrevista»). «Propuesta» la hizo la sesión que encargó esta guía y David aún no la ha aceptado: se puede quitar.

## Qué cubre

| Qué se prueba | Con qué | Página |
|---|---|---|
| Una operación de la API, como la ve quien llama | Ruta HTTP con `TestClient`, contra PostgreSQL de verdad | [philosophy.md](philosophy.md), [patterns/route-tests.md](patterns/route-tests.md) |
| Una regla del dominio con muchos bordes | Pruebas unitarias puras, en tabla | [domain-unit-tests.md](domain-unit-tests.md) |
| Un plazo | El reloj de prueba | [patterns/dates.md](patterns/dates.md) |
| Un correo | La bandeja de salida de prueba | [patterns/email.md](patterns/email.md) |
| Una migración o el contrato | Lo ensaya la CI | [migrations-and-contract.md](migrations-and-contract.md) |

## Antes de afirmar una convención

Antes de decir que algo «es» o «no es» la convención de pruebas del servidor, abre esta guía y sigue sus enlaces. No la deduzcas de las pruebas que ya existen. Si después de leerla no hay nada que aplique, dilo así: es una convención sin escribir, no una regla que falte.

## Tabla de contenidos

| Página | Qué dice |
|---|---|
| [philosophy.md](philosophy.md) | De fuera adentro, qué se simula, el ciclo |
| [style-rules.md](style-rules.md) | Las reglas de estilo P1 a P8 |
| [patterns/setup.md](patterns/setup.md) | El `conftest.py` raíz y el aislamiento |
| [patterns/builders.md](patterns/builders.md) | Constructores y factorías |
| [patterns/route-tests.md](patterns/route-tests.md) | La prueba de ruta, el error y la sesión |
| [patterns/dates.md](patterns/dates.md) | El reloj |
| [patterns/email.md](patterns/email.md) | El correo |
| [domain-unit-tests.md](domain-unit-tests.md) | Cuándo y cómo, en el dominio |
| [migrations-and-contract.md](migrations-and-contract.md) | Migraciones y contrato guardado |
| [checklist.md](checklist.md) | La lista de antes de escribir |
| [commands.md](commands.md) | El flujo; los comandos, pendientes del #21 |

## Qué está decidido y qué es propuesta

| Regla | En una línea | Origen |
|---|---|---|
| D-plan | Ruta HTTP contra PostgreSQL, rojo antes del código, solo correo y reloj simulados, CI ensaya migraciones y contrato | Decidido |
| 55 | La prueba de ruta mira solo lo que ve quien llama; nunca una tabla | Decidido |
| 56 | Estado con constructores y factorías, guardado por el repositorio; nunca SQL | Decidido |
| 57 | El reloj es un puerto; sin `freeze_time`; sin `now()` | Decidido |
| 58 | Rutas síncronas, `TestClient`, sin `async def` | Decidido |
| 59 | Migraciones una vez por sesión, tablas vacías antes de cada prueba, sin transacción, sin paralelo | Decidido |
| 60 | Estado HTTP y código estable, nunca el mensaje | Decidido |
| 61 | Un solo `conftest.py`, protegido; la CI rechaza dobles fuera de él | Decidido |
| P1 | Funciones sueltas, sin clases, con un fichero por operación | Decidido (62) |
| P2 | El nombre dice lo que ve quien llama y cuándo: el estado HTTP o el efecto | Decidido (63) |
| P3 | Preparar, actuar y comprobar, con línea en blanco | Decidido (63) |
| P4 | Un comportamiento por prueba | Decidido (63) |
| P5 | Valores esperados a mano | Decidido (63) |
| P6 | Comentarios solo para el porqué, y concisos | Decidido (63) |
| P7 | `assert` a secas; una respuesta pequeña (sin listas y hasta 8 campos en el contrato) se compara entera al menos una vez | Decidido (64) |
| P8 | Quien escribe, lee después: tras una escritura, una lectura por HTTP o el correo | Decidido (65) |
| P9 | La sesión sale del flujo real | Decidido (66) |
| P10 | La prueba de ruta es la norma; tabla unitaria del dominio solo si dos pruebas de ruta serían iguales salvo en los valores | Decidido (67) |
| P11 | Carpetas: `routes/<recorrido>/` y `domain/` | Decidido (68 y 69) |
| P12 | No hay pruebas de repositorio: una consulta se prueba por su ruta | Decidido (69) |
| P13 | La migración no lleva prueba y la CI la clasifica; el contrato se regenera y la CI etiqueta la PR | Decidido (70) |
| P14 | Datos claramente falsos: correos `@example.test`, nombres con el papel y una letra, teléfonos cualesquiera | Decidido (73) |
| P15 | El constructor es una clase con métodos en lenguaje del dominio, que termina en `.build()` o `.save()` | Decidido (74) |

## Sin decidir

- La forma exacta del cuerpo de un error. Fecha tope: antes del #29. Es el #95, que lo bloquea.
- Dónde cuelga la carpeta de pruebas dentro de la API, y los comandos. Pendiente del #21.
- En qué operaciones no se aplica la guarda de pruebas iguales salvo en los valores, ahora que una consulta se prueba por su ruta. Fecha tope: antes del #71. Está anotado en ese ticket.
- Detectar los cambios de contrato que rompen a una web antigua. Fecha tope: antes de que use el producto alguien que no sea David. Es el #96.
- Los nombres de las fixtures del `conftest.py` raíz (`client`, `clock`, `outbox`) y la forma de la bandeja: son ilustrativos hasta el #21.

Una página pendiente no es libertad para improvisar. Si tu ticket necesita lo que diría una de ellas, déjalo comentado en el ticket y ponle la etiqueta `ready-for-human`.
