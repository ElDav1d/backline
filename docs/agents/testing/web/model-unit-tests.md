# El modelo no tiene pruebas unitarias

En la web, la prueba es la de la página, de fuera adentro. Ninguna función del modelo tiene prueba unitaria: ni las fechas y los plazos, ni las validaciones, ni la tabla de estados. Lo decidió David el 21 de diciembre (pregunta 220 del plan).

## Por qué

- **La prueba de la página comprueba lo que ve una persona.** Una prueba unitaria del modelo comprueba cómo está hecho por dentro, y se rompe cuando alguien mueve la lógica de sitio sin cambiar nada de lo que se ve.
- **Cada caso, su prueba.** Que salgan pruebas de página casi iguales no es motivo para bajar a una unitaria. Cada una comprueba una cosa distinta, y no se juntan en una preparación compartida que las haga depender unas de otras.

## Lo que cambia en la práctica

- **Un borde del modelo,** como la medianoche, el cambio de hora o el día exacto en que cambia un aviso, tiene su propia prueba de la página, con sus datos de red.
- **Un mutante del modelo que sobrevive** se mata con una prueba de la página.
- **Una regla que solo ve una ruta** —la imagen de una tarjeta, un plazo que decide si se da— se mata con la prueba de la ruta, que le hace la petición y mira lo que devuelve: [patterns/test-route.md](patterns/test-route.md). Tampoco importa el modelo.
- **No hay ningún `*.test.ts` en `src/features/*/model/`.**

## Lo que no cambia

- **Los componentes UI del paquete** siguen con sus pruebas unitarias: [ui-component-unit-tests.md](ui-component-unit-tests.md).
- **El dominio del servidor** sigue con las suyas: `docs/agents/testing/server/domain-unit-tests.md`.
