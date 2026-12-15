# Los componentes UI: su ciclo y sus pruebas unitarias

Un componente UI no se implementa por adelantado, y no llega al paquete de componentes UI hasta que lo usa una segunda pantalla. Mientras solo lo usa una, vive en la carpeta `ui/` de su recorrido: `apps/web/src/features/<recorrido>/ui/`. Decidido en la pregunta 146 del plan, que corrige la 52.

## El ciclo

Un commit atómico por paso, con las comprobaciones en verde en cada uno.

1. **Primera pantalla.**
   - Se diseña. Queda en la foto del contrato antes de que nadie lo implemente.
   - Se implementa dentro de la vista, con el ciclo de la prueba de pantalla de [philosophy.md](philosophy.md).
   - Con la prueba en verde, al reordenar, se extrae a `ui/` de su recorrido y la misma prueba vuelve a pasar. No se toca `packages/ui`.
2. **Segunda pantalla.** Hay dos casos:

| Caso | Qué se hace |
|---|---|
| Se comporta igual | La segunda pantalla lo usa desde donde está, desde otro recorrido y a través de su índice, con su prueba de pantalla en verde. Después se mueve a `packages/ui` y pasan todas las pruebas |
| Necesita ampliarse | Se copia dentro de `ui/` del recorrido nuevo y se amplía hasta que su prueba de pantalla pase. Después, si el componente ya estaba en `packages/ui`, la variante se lleva allí. Si estaba en `ui/` de otro recorrido, las dos versiones se unen en `packages/ui` con el reordenado que deje todas las pruebas en verde, y se borran las copias. Pasan todas las pruebas |

3. **Las pruebas unitarias y las historias se escriben al llegar a `packages/ui`,** no antes. En `ui/` no hay ni unas ni otras: lo cubre la prueba de pantalla.

- **Si dos pantallas en marcha a la vez necesitan el mismo componente,** sus sesiones se comunican y lo resuelven entre ellas. Está en [../../git.md](../../git.md), «Dos tickets a la vez».
- **La copia no sale del ticket.** Al terminar no queda ninguna copia suelta.
- **Lo diseñado no se implementa hasta que una pantalla lo usa.** Un estado que está en la ficha y que ninguna pantalla usa todavía no está en el componente.
- **Nada que la ficha no diga.**
- **Un componente UI no tiene ticket propio.** Lo que le falta lo dice la comparación entre su ficha y sus historias, que lista los estados de la ficha que todavía no tienen historia.

## El reparto

Vale solo para los componentes de `packages/ui`.

| Qué | Dónde | Qué dice |
|---|---|---|
| La prueba unitaria | En el `__tests__/` del componente: `Button.test.tsx`, con su `helpers.ts` | Qué hace el componente |
| La historia | Junto al componente: `Button.stories.tsx` | Un estado por historia, con su prueba de interacción, su comprobación de accesibilidad y su captura |

Un componente del paquete tiene las dos. Las pruebas unitarias no sustituyen a la prueba de interacción de la historia.

Las dos se escriben al llegar al paquete, y solo para los estados que el componente tiene.

## Qué comprueba

Vale solo para los componentes de `packages/ui`. Lo de fuera de un componente UI son sus propiedades, sus eventos y su ARIA. Se comprueba **solo lo que el componente tiene:**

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

## Lo que está en `ui/` no tiene pruebas unitarias ni historias

Una vista sale de una pantalla al reordenar, cuando la prueba de pantalla ya la cubre. Lo mismo vale para un componente que vive en el `ui/` de su recorrido: darle una prueba propia sería comprobar lo mismo dos veces.

Lo que llega al paquete de componentes UI pasa a ser librería: lo usan al menos dos pantallas, y las siguientes lo usarán sin que nadie pueda ver todos sus usos. Por eso recibe sus pruebas unitarias y sus historias al llegar.
