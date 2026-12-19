# Las pruebas unitarias del modelo

La prueba principal de la web es la de la página. El modelo tiene pruebas unitarias solo en tres casos.

**Está a prueba.** Si resultan redundantes con las de la página y encarecen el trabajo, se quitan. Se revisa al terminar el primer recorrido.

## Cuándo sí: tres casos

| Caso | Por qué no basta la prueba de la página | Ejemplo |
|---|---|---|
| Fechas y plazos | El fallo está en el borde: la medianoche, el cambio de zona horaria o el día exacto en que cambia el aviso. La prueba de una página comprueba una fecha | Cuántos días quedan hasta la fecha límite |
| Validaciones de un formulario | Si la web deja pasar algo inválido, la API lo rechaza. Una regla que bloquea una entrada válida no la arregla nadie | La fecha límite va antes del concierto |
| La tabla de estados | Los datos de la prueba de una página no traen todos los estados | Qué palabra y qué forma lleva un trato cancelado |

La pregunta que lo decide: **«¿cubrir estos casos desde la página pediría varias pruebas casi iguales?»**

- **Sí:** una prueba unitaria.
- **No:** lo cubre la prueba de la página.

## Cuándo no

- **Una vista.** La cubre la prueba de la página, como dice [ui-component-unit-tests.md](ui-component-unit-tests.md).
- **Un hook.**
- **El papel de datos.** Lo cubre la prueba de la página, con la red simulada.
- **Una función del modelo que no es de los tres casos.** La cubre la prueba de la página.

Ninguna función tiene prueba unitaria por estar en el modelo. No hay pruebas por capa.

## En qué momento

Después de la prueba de la página, en el paso de reordenar del ciclo, cuando la lógica sale al modelo. Nunca antes, ni en su lugar.

La prueba de la página sigue comprobando un caso de principio a fin. La unitaria comprueba los bordes.

## Qué forma tiene

- **Va junto al fichero que prueba:** `model/deadline.test.ts`.
- **Solo Vitest.** Sin pintar nada, sin red simulada y sin dobles. Si una función del modelo necesita preparación para poder probarse, está mal colocada.
- **Los casos van en una tabla,** con `it.each`, un borde por fila.
- **Le aplican las reglas de estilo 1, 2, 3, 5, 6, 7 y 8** de [style-rules/index.md](style-rules/index.md).

```ts
// model/deadline.test.ts
import { daysLeft } from './deadline'

it.each([
  { now: '2026-12-10T09:00:00+01:00', deadline: '2026-12-17T18:00:00+01:00', expected: 7 },
  { now: '2026-12-16T23:59:00+01:00', deadline: '2026-12-17T18:00:00+01:00', expected: 1 },
  { now: '2026-12-17T00:00:00+01:00', deadline: '2026-12-17T18:00:00+01:00', expected: 0 },
])('returns $expected days left at $now', ({ now, deadline, expected }) => {
  const days = daysLeft(new Date(deadline), new Date(now))

  expect(days).toBe(expected)
})
```

El nombre de la función y lo que devuelve son ilustrativos. En el ejemplo, la fecha de hoy le llega a la función como argumento: así no hace falta simular el reloj.
