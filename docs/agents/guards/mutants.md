# Los mutantes

Miden si las pruebas detectan un cambio en el código: las del dominio del servidor, y las del modelo de la web. Los del servidor los lanza `apps/api/tools/mutants.py` con mutmut, los de la web `apps/web/mutants.ts` con Stryker, y su razonamiento está en `docs/discovery/05-plan.md`, «El orden de la CI y dónde corren los mutantes».

| Cuáles | Cuándo | Qué pasa si sobrevive uno nuevo | A mano |
|---|---|---|---|
| Los del módulo de permisos | En la PR que toca el código de la API o sus pruebas, la matriz de los permisos, la herramienta o la lista de aceptados, tras la comprobación de la API en verde | La PR falla | `pnpm mutants:permissions` |
| Los de todo el dominio, permisos incluidos | Cada noche, sobre `main` | Se abre un ticket con `ready-for-human`. No se deshace nada | `pnpm mutants:domain` |
| Los del modelo de la web: las carpetas `model/` de `apps/web/src/features/` | Cada noche, sobre `main`, en su propio trabajo de `mutants.yml` | Se abre un ticket con `ready-for-human`, «Mutantes vivos nuevos en el modelo de la web». No se deshace nada | `pnpm mutants:web` |

- **De noche corren también los de los permisos,** que cuestan segundos: así sale el que deja vivo una PR que no los lanzaba.
- **Una prueba de ruta también mata mutantes de los permisos.** Por eso los lanza la PR que toca cualquier prueba de la API, o su código, y no solo el módulo y sus pruebas.
- **Qué rutas lanzan los de los permisos** lo dice `.github/scripts/parts.ts`.
- **Corren contra las pruebas del dominio, las de ruta y las especificaciones,** no contra las de las herramientas. Una regla con un solo caso no tiene tabla unitaria, y a sus mutantes solo los matan sus pruebas de ruta (pregunta 67 del plan). Lo fija `[tool.mutmut]` en `apps/api/pyproject.toml`.
- **Cómo elige mutmut 3.10 las pruebas de cada mutante:** primero lanza todas las pruebas una vez y apunta qué pruebas llaman a cada función. Después, a cada mutante le lanza solo las que llaman a su función. Un mutante de una función que ninguna prueba llama sale como «no tests», y cuenta como vivo.
- **Corren de uno en uno.** Todas las pruebas de un mutante usan la misma base de datos, y dos mutantes a la vez se rompen las pruebas el uno al otro: medido, en paralelo morían los 126 mutantes del dominio y en serie sobrevivían 8.
- **Corren con la máquina en UTC,** como la CI. Con la hora de Madrid sobrevivía un mutante que en UTC muere.
- **Lo que tardan, medido el 14 de diciembre:** los 70 de los permisos, unos 50 segundos en local y 52 en la CI de la PR #178; los 126 de todo el dominio, unos 90 segundos en local. Crecen con el dominio y con sus pruebas de ruta. Medido el 29 de diciembre en local, con el ejecutor de la matriz conectado (#116): los de los permisos, 5 minutos y 26 segundos, y 3 minutos y 10 segundos sin él, en `main`. El ejecutor entero son unos 50 segundos, y mutmut lo lanza varias veces.
- **Vivo es todo lo que no muere:** uno que sobrevive, uno sin pruebas, uno sospechoso o uno sin comprobar. Muerto es el que mata una prueba, el que agota el tiempo y el que rechazan los tipos.
- **mutmut no muta lo que está fuera de una función,** como la tabla `ALLOWED` de los permisos. Esa tabla la comprueba el ejecutor de la matriz, fila a fila, desde el #116: una fila cambiada en ella pone en rojo la prueba de su línea.

## Los de la web

- **Los lanza Stryker con su lanzador de Vitest,** que funciona con el Vitest 5.1.2 de la web. La configuración está en `apps/web/stryker.config.json`, y `apps/web/mutants.ts` lo ejecuta y `apps/web/mutants-report.ts` lee su informe y dice cuáles sobreviven; las tres rutas están protegidas. Con `--report <fichero>` los escribe en un JSON, que lee `.github/scripts/mutants-ticket.ts` con el argumento `web`.
- **Corren contra todas las pruebas de la web,** que son las de las páginas: el modelo no tiene pruebas unitarias, y es una página la que mata sus mutantes. Un mutante que ninguna prueba ejecuta cuenta como vivo.
- **Vivo es el que sobrevive o el que ninguna prueba ejecuta.** Muerto es el que mata una prueba, el que agota el tiempo y el que rechaza TypeScript, con `@stryker-mutator/typescript-checker`.
- **Corren en procesos aparte (`pool: forks`),** no en hilos: así una prueba que cambia `process.env.TZ` para probar una fecha cambia de verdad el reloj, y mata el mutante que quita la zona horaria del lugar.
- **Cambian los ficheros en su sitio,** `inPlace`, y los restauran al terminar: el Vitest de la web lee `packages/ui` y el contrato fuera de `apps/web`, y en una copia aparte no los encuentra. La copia de seguridad está en `node_modules/.stryker-tmp`, para que Vitest no la tome por pruebas. Si se corta la ejecución a medias y quedan ficheros cambiados, `git checkout` los deja como estaban.
- **Corren de noche y no en la PR:** tardan más de un minuto. Lo medido el 21 de diciembre: unos 5 minutos y 50 segundos en local con los 577 mutantes de once ficheros, con 2 procesos, y 488 segundos (8 minutos y 8) en la CI, medidos en la ejecución de la PR #322 con un disparador temporal que ya no está. Después, en la CI, 27 minutos y medio el 23 de diciembre con 1.612 mutantes; el 25, con 2.377, se canceló a los 30. El 26, con 2.419, los mutantes tardaron 59 minutos y 24 segundos (1,47 segundos por mutante), y el trabajo entero 59 minutos y 56 segundos: la primera pasada completa con el tope de 60, que lo cumplió por 4 segundos. El tope del trabajo `web` es de 90 minutos.
- **Algunos sobreviven y no se pueden matar con la prueba de una página ni de una ruta.** Salen cada noche en el ticket de los mutantes de la web. Solo el último está aceptado; los demás, hasta que David decida.
  - `list.uncovered += 1` mutado a `-= 1` en `load-list.ts`: las pantallas solo miran si vale cero, y un contador que solo sube o solo baja nunca vuelve a cero.
  - `return '/'` de la dirección que no se puede leer en `returnPathOf` de `sign-in.ts`: la pantalla vuelve a pasar el resultado por `returnPathOf`, y una cadena vacía sale de ahí como `/`.
  - El recorte de espacios de `looksLikeEmail` en `sign-in.ts`: es conocido, y no se ve en ninguna página porque la pantalla ya recorta la dirección antes de llamar.
  - `ems * size <= CARD_TEXT_WIDTH` mutado a `<` en `fittedSize` de `wanted-page.ts`: **aceptado por David el 22 de diciembre de 2026, en la pregunta 245 del plan.** Solo cambia el caso en que el texto de la tarjeta mide justo el ancho, y lo que cambia es un píxel de tamaño de letra. Matarlo pedía una prueba hecha a medida del mutante, con un texto buscado para medir eso y un umbral de píxeles elegido a ojo, que fallaría al cambiar la fuente sin nada roto.
- **mutmut y Stryker no cuentan igual:** la lista de aceptados vale solo para la API. En la web un vivo nuevo se mata con una prueba, o se comenta en el ticket.

## Los vivos que se aceptan

Están en `apps/api/accepted_mutants.toml`, cada uno con la función que cambia, la línea de antes, la de después y su porqué. La herramienta imprime cada mutante nuevo en esa forma.

- **Un mutante vivo que no está en la lista es nuevo,** y falla.
- **Dos mutantes idénticos cuentan como dos.** La lista acepta tantos como entradas iguales tenga, y uno más que los aceptados es nuevo.
- **Uno de la lista que ya no sobrevive también falla,** con el aviso de quitarlo: si se quedara, escondería a uno nuevo con la misma mutación.
- **Se cierran como una especificación:** lo propone Fable en primer plano, lo revisa David, y lo cambia la PR de un ticket «Especificación:». Un agente de fondo que ve sobrevivir uno nuevo no lo acepta: o escribe la prueba que falta, o lo deja comentado en el ticket.
- **El ticket de la noche** se titula «Mutantes vivos nuevos en el dominio del servidor». Mientras está abierto, la noche siguiente le añade solo los que no tiene. No lleva fecha en el tablero: la CI no tiene permiso sobre él.
