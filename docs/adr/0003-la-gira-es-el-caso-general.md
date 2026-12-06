# La gira es el caso general, y la fecha suelta su caso más sencillo

La entrevista probó el producto con una fecha suelta, porque es el caso que David ha vivido. David decidió que el caso para el que es el producto es la gira: una noche fuera molesta, pero a quien más le cambia es a la banda que encadena 14 fechas en furgoneta. Por eso el modelo parte de la gira y trata la fecha suelta como una gira de una sola fecha, y no al revés, aunque el MVP solo sepa agrupar hojas.

Lo decidimos así porque añadir la gira más tarde a un modelo pensado para noches sueltas obligaría a rehacerlo, y guardar desde el principio qué hojas van juntas cuesta poco. David asume que parece poco lean.

## Opciones consideradas

- **La fecha suelta ahora y la gira como añadido posterior.** Fue la apuesta de Fable. Es más barata hoy, pero deja sin registrar qué conciertos forman una gira.
- **La gira completa en el MVP:** la misma petición en todas las ciudades y el cálculo de qué pieza puede quedarse en casa. Multiplica por cada ciudad una hipótesis que aún no está probada en una sola, y no cabe en el plazo.

## Consecuencias

- En el MVP una gira solo agrupa hojas, y cada hoja se gestiona por separado. Si no cabe, cae la agrupación y queda la lista de conciertos.
- Qué se hace con las giras guardadas se decide más adelante, con uso real.
- Cómo se le enseña una fecha suelta a quien la organiza, como una gira de una fecha o sin nombrar la gira, queda abierto.
- David no gira ahora, así que el caso principal no puede probarlo él.
