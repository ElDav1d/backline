# Las pruebas unitarias de una base

Una base del sistema de diseño se construye antes que ninguna pantalla y sin ninguna pantalla que la use. En su ticket no hay prueba de pantalla que pueda ponerse en rojo primero: su prueba propia es la única.

## El reparto

| Qué | Dónde | Qué dice |
|---|---|---|
| La prueba unitaria | En el `__tests__/` de la base: `Button.test.tsx`, con su `helpers.ts` | Qué hace la base |
| La historia | Junto al componente: `Button.stories.tsx` | Cómo se ve: un estado por historia, con su comprobación de accesibilidad y su captura |

Las historias no llevan prueba de interacción. Lo que hace la base se comprueba una sola vez, en su prueba unitaria.

## Qué comprueba

Lo de fuera de una base son sus propiedades, sus eventos y su ARIA. Se comprueba **solo lo que dice su ficha:**

- **El teclado:** con qué teclas se usa.
- **Los eventos:** los emite con el dato correcto, y no los emite deshabilitada ni esperando.
- **El valor que le pasan:** lo refleja.
- **El nombre accesible que le pasan:** llega a quien usa un lector de pantalla.

Una base no tiene un estado, una propiedad ni una variante que su ficha no pida. Y su prueba no comprueba nada que la ficha no diga.

## En qué se distingue de una prueba de pantalla

- **Aquí sí se usan espías** sobre las funciones que la base recibe por propiedades. Son su frontera.
- **No hay red.** Su `__tests__/` solo lleva la prueba y `helpers.ts`: no hay nada que simular.
- **Toda acción va a `helpers.ts`,** igual que en una prueba de pantalla. La prueba no llama a `userEvent`. Está en [patterns/interaction-helpers.md](patterns/interaction-helpers.md).
- **Le aplican las diez reglas de estilo** de [style-rules/index.md](style-rules/index.md).

## Las vistas no tienen pruebas unitarias

Una vista sale de una pantalla al reordenar, cuando la prueba de pantalla ya la cubre. Darle una prueba propia sería comprobar lo mismo dos veces.

Si una vista sube al paquete de bases, pasa a ser librería y recibe sus pruebas unitarias en ese momento.
