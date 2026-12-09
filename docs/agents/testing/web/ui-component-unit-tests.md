# Los componentes UI: su ciclo y sus pruebas unitarias

Un componente UI no se implementa por adelantado. Se diseña antes, nace dentro de una pantalla y sube al paquete de componentes UI cuando ya funciona.

## El ciclo

1. **Se diseña.** Queda en la foto del contrato antes de que nadie lo implemente.
2. **Nace en una vista.** La primera pantalla que lo necesita lo implementa en su vista, con el ciclo de la prueba de pantalla de [philosophy.md](philosophy.md).
3. **Se extrae al paquete de componentes UI,** con el ciclo de sus pruebas unitarias: primero la prueba, después el componente. Sube solo con lo que esa pantalla usa. La prueba de pantalla sigue en verde.

Cuando otra pantalla lo necesita, hay dos casos:

| Caso | Qué se hace |
|---|---|
| Se comporta igual | Se usa desde el paquete, con el ciclo de la prueba de pantalla |
| Necesita un comportamiento más | Se copia a la vista la versión del paquete y se amplía ahí, con el ciclo de la prueba de pantalla. Después las dos versiones se unen en el paquete, con el ciclo de las pruebas unitarias. Todas las pruebas de pantalla afectadas siguen en verde |

- **La extracción es el paso de reordenar de la pantalla.** Va en su mismo ticket.
- **Si dos pantallas en marcha a la vez necesitan el mismo componente,** sus sesiones se comunican y lo resuelven entre ellas. Está en [../../git.md](../../git.md), «Dos tickets a la vez».
- **La copia no sale del ticket.** Al terminar hay una sola versión, en el paquete.
- **Lo diseñado no se implementa hasta que una pantalla lo usa.** Un estado que está en la ficha y que ninguna pantalla usa todavía no está en el componente.
- **Un componente UI no tiene ticket propio.** Lo que le falta lo dice la comparación entre su ficha y sus historias, que lista los estados de la ficha que todavía no tienen historia.

## El reparto

| Qué | Dónde | Qué dice |
|---|---|---|
| La prueba unitaria | En el `__tests__/` del componente: `Button.test.tsx`, con su `helpers.ts` | Qué hace el componente |
| La historia | Junto al componente: `Button.stories.tsx` | Un estado por historia, con su prueba de interacción, su comprobación de accesibilidad y su captura |

Un componente UI tiene las dos. Las pruebas unitarias no sustituyen a la prueba de interacción de la historia.

Las dos se escriben al extraer, y solo para los estados que el componente tiene.

## Qué comprueba

Lo de fuera de un componente UI son sus propiedades, sus eventos y su ARIA. Se comprueba **solo lo que el componente tiene:**

- **El teclado:** con qué teclas se usa.
- **Los eventos:** los emite con el dato correcto. Si tiene los estados deshabilitado o esperando, en ellos no los emite.
- **El valor que le pasan:** lo refleja.
- **El nombre accesible que le pasan:** llega a quien usa un lector de pantalla.

Un componente UI tiene dos límites: nada que ninguna pantalla use, y nada que su ficha no diga. Su prueba no comprueba nada más.

## En qué se distingue de una prueba de pantalla

- **Aquí sí se usan espías** sobre las funciones que el componente recibe por propiedades. Son su frontera.
- **No hay red.** Su `__tests__/` solo lleva la prueba y `helpers.ts`: no hay nada que simular.
- **Toda acción va a `helpers.ts`,** igual que en una prueba de pantalla. La prueba no llama a `userEvent`. Está en [patterns/interaction-helpers.md](patterns/interaction-helpers.md).
- **Le aplican las diez reglas de estilo** de [style-rules/index.md](style-rules/index.md).

## Las vistas no tienen pruebas unitarias

Una vista sale de una pantalla al reordenar, cuando la prueba de pantalla ya la cubre. Darle una prueba propia sería comprobar lo mismo dos veces.

Lo que sube al paquete de componentes UI pasa a ser librería: lo usarán pantallas que todavía no existen. Por eso recibe sus pruebas unitarias al subir.
