# Las salvaguardas

Qué frena a un agente en su máquina, y qué le dice después la CI, que tiene la última palabra. El razonamiento está en `docs/discovery/05-plan.md`, sección «Las salvaguardas, en capas».

## Las capas

| Capa | Cuándo corre | Qué hace | Dónde está |
|---|---|---|---|
| Antes de actuar | Antes de cada orden de terminal y de cada lectura o escritura de un fichero | Niega fusionar una PR, empujar a `main`, forzar un push, saltarse los hooks de git y leer un secreto. En una sesión de fondo, niega también escribir en una ruta protegida e ir con la terminal al puerto de depuración de un navegador, el 9222. **Tiene dos capas:** el hook es la principal y entiende los atajos (`curl -d @.env`, `+refspec`, `-fn`); las reglas `deny` son la segunda, en las formas directas, y no dependen de que el hook arranque | El hook, en `.claude/hooks/pre-tool-use.ts`. Las reglas, en `permissions.deny` de `.claude/settings.json` |
| Al editar | Después de cada fichero editado | Formato y lint de ese fichero. Avisa solo de los problemas que no estaban tras la edición anterior del mismo fichero | `.claude/hooks/post-tool-use.ts` |
| Al terminar | Cuando una sesión de fondo da su turno por terminado | Lanza `pnpm check:<parte>` de cada parte tocada y mira que no haya cambiado ninguna ruta protegida. En rojo, no deja parar. Las lanza con Node 24 delante en el PATH, sea cual sea el `node` de la sesión: el que ejecuta el hook si es un 24, y si no, el 24 más nuevo que haya instalado nvm | `.claude/hooks/stop.ts` |
| Al hacer commit | En cada commit | Exige la línea de coautoría si el commit sale de una sesión de agente | `.githooks/commit-msg` |
| En la CI | En cada PR | Lanza la comprobación de cada parte que la PR toca, y los mutantes de los permisos si los toca. Con la copia de `main`, mira que la PR no cambie una ruta protegida fuera de su tipo de ticket, que una PR de especificación traiga el commit de David y que no deje ninguna prueba desactivada | `.github/workflows/` y `.github/scripts/` |
| Al fusionar | Cuando David fusiona una PR | Marca en el ticket los criterios que la PR trae marcados | `.github/workflows/criteria.yml` |
| De noche | Cada noche, sobre `main` | Lanza los mutantes de todo el dominio del servidor y abre un ticket si sobrevive uno nuevo | `.github/workflows/mutants.yml` |

- **Las reglas `deny` valen en todos los modos de permisos,** también en `bypassPermissions`, con el que corren las sesiones de fondo. Casan con la llamada, no con la intención: por eso no sustituyen al hook. Ninguna niega algo que el hook deje pasar, así que las sesiones de David siguen haciendo lo de siempre: `git push origin ticket/…`, un commit que cita `--no-verify` en su mensaje o `.env.example`. Una `Read` con `!` saca `.env.example` de las de `.env.*`.
- **La lista no puede divergir.** Cada negativa sin excepción de `.claude/hooks/lib/commands.ts` es una clave de `REASONS`, y `.claude/hooks/test/deny-rules.test.ts` falla si una clave no tiene en su tabla sus reglas (o la razón de no tenerlas, como las variables de sesión), si `settings.json` lleva una regla que la tabla no lista, o si una regla casa con una orden que el hook deja pasar. Una negativa nueva sin excepción se añade a `REASONS`, a esa tabla y a `settings.json`.
- **Los hooks de Claude Code se cargan solos** desde `.claude/settings.json`, también en una sesión en la nube.
- **Al abrir una sesión en la nube, `.claude/hooks/session-start.ts` recuerda cómo se llama la rama de un ticket y arranca Docker,** que `pnpm check:api` necesita. No es una salvaguarda. En una máquina local no hace nada.
- **El hook de git lo instala `pnpm install`** en un clon recién hecho. En un clon que ya estaba instalado, `pnpm run prepare`. Queda en la carpeta de git que comparten todas las copias de trabajo, y desde ahí llama al `.githooks/commit-msg` de la copia donde se hace el commit.
- **Funcionan en cualquier copia de trabajo,** no solo en la carpeta principal.
- **Están escritos en TypeScript,** y Node 24 los ejecuta tal cual, sin compilar. Por eso solo llevan sintaxis que se borra: ni `enum` ni `namespace`, y los `import` con su extensión `.ts`.
- **Se comprueban con `pnpm check:guards`,** ellos y los scripts de la CI: primero los tipos, con `tsc --noEmit` y el `tsconfig.json` de la raíz, y después las pruebas. Hay un intento probado de cada negativa.
- **No pasan por ESLint ni por Prettier.** `tsc` hace de lint, con los avisos de variables y parámetros sin usar y de funciones que no devuelven en todos los caminos (pregunta 88 del plan).

## Primer plano y fondo

Una sesión es de fondo si se cumple una de estas tres cosas:

| Cómo se lanzó | Qué la delata |
|---|---|
| Con `claude --bg` | La variable `CLAUDE_JOB_DIR`, que pone Claude Code |
| En la nube | `CLAUDE_CODE_REMOTE=true`, que pone Claude Code |
| Con `claude -p` | `BACKLINE_BACKGROUND=1`, que tiene que poner quien la lanza: Claude Code no la marca |

En una sesión de primer plano David está delante. Las negativas, el aviso al editar y la línea de coautoría valen igual. La negativa del puerto 9222, las rutas protegidas y el freno al terminar, no.

## Las rutas protegidas

La lista está en `.claude/hooks/lib/protected.ts`.

| Qué | Rutas | Quién las escribe de fondo | Qué PR las cambia |
|---|---|---|---|
| Las especificaciones, su registro y su ejecutor | `specs/` y `apps/api/tests/specs/` | Nadie | La de un ticket «Especificación:», con un commit hecho fuera de una sesión de agente |
| Los mutantes vivos aceptados | `apps/api/accepted_mutants.toml` | Nadie | La de un ticket «Especificación:», como las especificaciones |
| La foto del contrato | `contract-photo/` | Nadie | La de un ticket «Diseño:» |
| El interruptor | `.claude/guard-switch.json` | Nadie | Una que no toca ningún otro fichero |
| La configuración que vigila: los hooks, la CI, el formato, el lint, las pruebas y el despliegue | `.claude/settings.json`, `.claude/hooks/`, `.githooks/`, `.github/`, los ficheros de configuración de Prettier, ESLint, ruff, import-linter, Vitest, Playwright y pytest, las reglas propias del lint de la web, las comprobaciones del paquete de componentes UI y lo que apunta qué pintan de él las pruebas de la web, las guardas de vocabulario y de comentarios del servidor, las de sus pruebas, el ensayo de sus migraciones los pasos con que sube y baja cada una (`apps/api/tools/database.py`) y la configuración de Alembic con que se ejecutan (`apps/api/migrations/env.py` y `apps/api/alembic.ini`), la herramienta de los mutantes, el glosario, que leen las guardas, el `package.json` de la raíz, que lanza las del servidor, y lo que decide cómo se despliega: `render.yaml`, `apps/web/vercel.json` y `apps/api/Dockerfile` | Solo una sesión con permiso, y con el interruptor abierto | La de un ticket «Entorno:» o «Esqueleto:» |

- **Una ruta queda protegida desde que existe en `main`.** El ticket que la crea puede crearla.
- **El permiso lo da quien lanza la sesión,** con `BACKLINE_GUARDS=1`, y solo a un ticket titulado «Entorno:» o «Esqueleto:». Un agente no puede dárselo: las variables de su sesión no se cambian desde dentro, y el hook niega la orden que lo intenta.
- **En la nube, el permiso lo da el entorno «Backline Cloud Entorno»** de claude.ai/code, que lleva `BACKLINE_GUARDS=1`. David lo elige solo al abrir la sesión de un ticket «Entorno:» o «Esqueleto:»; los demás tickets van con «Backline Cloud Agents», que no lleva la variable. Si se elige para otro ticket, los hooks no lo frenan: lo frena la CI, que rechaza la PR que cambia una ruta protegida fuera de su tipo de ticket. Se deshace borrando ese entorno o quitándole la variable (pregunta 203 del plan).
- **Si un ticket de otro tipo necesita cambiar una ruta protegida,** ese cambio va en un ticket «Entorno:» aparte, con su PR, que se fusiona antes. Abrirle el permiso al lanzarlo no basta: `pr-rules` rechaza su PR. El cambio se copia idéntico (`git checkout <rama> -- <fichero>`), y al traer `main` desaparece de la diferencia de la otra PR (pregunta 239 del plan).
- **El permiso no alcanza a las especificaciones, a la foto ni al interruptor.**
- **Por la terminal no se impide, se detecta.** Si un agente cambia una ruta protegida con una orden de terminal, el freno al terminar lo ve y no le deja acabar hasta que lo deshace.

## El interruptor

Es `.claude/guard-switch.json`, y dice `{ "open": true }` o `{ "open": false }`.

- **Solo cuenta su versión de `main`.** Cambiarlo en una rama no hace nada hasta que la PR se fusiona, y solo fusiona David.
- **Cerrado, o si falta, ninguna sesión de fondo toca la configuración que vigila,** lleve o no el permiso.
- **Lo abre y lo cierra David.** Está abierto mientras se construye el entorno del MVP.

## Cuando una sesión de fondo no consigue el verde

Cada vez que intenta terminar en rojo recibe lo que falla y sigue trabajando. Al tercer intento, el propio hook:

1. Comenta en el ticket qué falla, con la salida de la comprobación.
2. Le quita `ready-for-agent` y le pone `agent-stuck`.
3. Lo pasa a la columna Bloqueado del tablero de tickets.
4. Deja terminar la sesión.

El número del ticket sale del nombre de la rama, `ticket/<número>-…`.

**En la nube la tarjeta no se mueve.** Una sesión solo alcanza las rutas REST de su repositorio, y el tablero es de la cuenta de David, así que el ticket queda con su comentario y `agent-stuck` en la columna donde estaba. Por eso el hook comenta y etiqueta por REST, con `gh api`: `gh issue` va por GraphQL, que en la nube no hay (#156).

## La CI

Son siete workflows, en `.github/workflows/`. Sus scripts están en `.github/scripts/`, escritos como los hooks y probados con ellos.

| Workflow | Cuándo corre | Qué hace |
|---|---|---|
| `ci.yml` | En cada PR, con el código de la PR | Lanza `pnpm check:<parte>` de cada parte que la PR toca, y de ninguna otra. Después, si toca los permisos, sus mutantes. Si toca la web, el paquete de componentes UI, la API o `e2e/`, ejecuta el guion de la demo (véase abajo). Si toca una historia de `packages/ui/src` o de `apps/web/src`, saca las capturas (véase abajo) |
| `pr-rules.yml` | En cada PR, con la copia de `main` | Falla si la PR cambia una ruta protegida fuera de su tipo de ticket, si es de especificación y ninguno de sus commits que cambian `specs/` se hizo fuera de una sesión de agente, o si deja una prueba desactivada. Dice qué fichero y por qué. Aparte, pone la etiqueta `contract-changed` a la PR que cambia el contrato guardado de la API |
| `deploy.yml` | Al fusionarse una PR, en cada push a `main` | Aplica las migraciones, despliega la API y la web, y lanza contra lo desplegado las pruebas de extremo a extremo. Si falla, `main` queda en rojo. Cómo funciona y cómo se vuelve atrás está en `docs/agents/server.md`, «El despliegue» |
| `mutants.yml` | Cada noche sobre `main`, y a mano desde la pestaña Actions | Lanza los mutantes de todo el dominio del servidor y, en otro trabajo, los del modelo de la web. Si sobrevive uno nuevo, o uno aceptado ya no sobrevive, abre un ticket para David |
| `captures-cleanup.yml` | Al cerrarse o fusionarse una PR de una rama de este repositorio | Borra de la rama `story-captures` la carpeta de las capturas de esa PR |
| `deadline-notices.yml` | Cada mañana sobre `main`, y a mano desde la pestaña Actions | Llama a `POST /deadline-notices` de la API para avisar de los «se busca» vencidos sin trato. La misma llamada borra las IP de los códigos pedidos hace más de un día. Usa el entorno `production`. Está en `docs/agents/server.md`, «Los avisos de «se busca» vencido» |
| `criteria.yml` | Al fusionarse una PR | Marca en el ticket cada criterio que la descripción trae como `- [x]` y que coincide letra por letra con uno sin marcar. Los que no coinciden con ninguno los lista en un comentario de la PR |

- **`main` exige dos comprobaciones en verde:** `ci` y `pr-rules`. Sin las dos, una PR no se fusiona, tampoco la de David. No exige que la rama esté al día con `main`.
- **Si la propia CI se rompe, bloquea todas las PR.** La salida es de David: quita las dos comprobaciones de la regla de `main`, en Settings → Rules, y las vuelve a poner cuando esté arreglada.
- **El guion de la demo** (`demo` en `ci.yml`, #414) corre contra un sistema levantado en el propio trabajo: PostgreSQL, la API y la web compilada. Forma parte de `ci`: una PR que lo rompe no se fusiona. No lee ningún secreto ni usa el entorno `production`, porque los correos salen del registro de la API. Tiene un tope de 10 minutos. Lo decide `.github/scripts/parts.ts` con la misma tabla de rutas que las comprobaciones: corre si la PR toca la parte de la web, la del paquete, la de la API o la de extremo a extremo, así que lo lanza también lo que toca todas, como la CI o las dependencias. Cómo funciona y cómo se lanza en local, en `docs/agents/testing.md`, «De extremo a extremo».
- **Las capturas de las historias** (`captures` en `ci.yml`, #228) salen solo si la PR toca una historia. Pinta en Chromium, en el tema claro, cada historia de los ficheros tocados y la deja junto a la captura de su estado en la ficha: la foto y la historia, dos imágenes, en dos columnas de la tabla. `SendFailed` se empareja con `send-failed.light.png`, y con las `-tablet` y `-desktop` si la ficha las tiene. La ficha de una historia es la carpeta cuyo nombre tiene las mismas palabras que su fichero (`CreateGigSheetView` y `gig-sheet-create`), o las de la carpeta de su recorrido más las de su fichero (`features/gig-sheet/piece/PieceView` y `gig-sheet-piece`). Solo lo hace en una PR cuya rama es de este repositorio, nunca de un fork. Tres trabajos: `captures` pinta y sube las imágenes como artefacto, sin permiso de escritura; `publish-captures`, con `contents: write` y nada más, las empuja a la rama `story-captures` de este repositorio, en una carpeta por PR (`pr-12`), con el script de `main`. La rama guarda siempre un solo commit, sin padre, con el estado de todas las carpetas: cada subida lo reescribe y fuerza solo esa rama, así que su historia no crece. Las subidas y los borrados van de uno en uno en todo el repositorio, sin cancelarse. Las imágenes del comentario apuntan al commit de su subida, no al nombre de la rama, para que la caché no enseñe capturas viejas y sin ejecutar nunca el código de la PR; y `comment-captures`, con `pull-requests: write`, deja en la PR un comentario que se actualiza en vez de repetirse. El comentario enseña las capturas, que se ven en la propia PR sin descargar nada, en una tabla de markdown: una fila por estado y ancho, con la foto y la historia en columnas. Las historias sin captura salen aparte, por su nombre. Antes de la tabla lleva el recordatorio «Antes de fusionar», con la orden `/verify la PR #<número>` en un bloque de código para copiarla: sale también cuando solo hay historias sin captura, y una sola vez aunque el comentario se actualice. Solo recuerda; no impide fusionar. Al cerrarse o fusionarse la PR, `captures-cleanup.yml` borra su carpeta de la rama. Un fork no tiene ninguna: su token no escribe. No forma parte de `ci`: no impide fusionar. Los scripts son `render-captures.ts`, `captures-branch.ts` y `comment-captures.ts`, y el emparejamiento, `lib/story-captures.ts`.
- **Qué rutas tocan cada parte** lo dice `.claude/hooks/lib/parts.ts`. Es la misma tabla que lee el freno al terminar. La CI, las versiones fijadas y las dependencias tocan todas las partes, el paquete de componentes UI toca también la web, que lo usa, la foto del contrato toca el paquete, que se comprueba contra ella, las especificaciones tocan la API, cuyas pruebas las leen, `render.yaml`, que dice cómo se despliega la API, la toca también, el glosario toca la web, el paquete y la API, cuyo lint lee los sinónimos prohibidos, las reglas propias del lint de la web tocan el paquete, que nombra las cosas con su regla de vocabulario, y el formato toca también las pruebas de extremo a extremo, y `docs/` toca las salvaguardas, que lo leen.
- **Lo que queda por resolver antes de abrir el producto se apunta en el #137.** `pnpm check:guards` falla si una línea de `docs/` dice «alguien que no sea David» o «un cartel que no sea el de David» y ni ella ni su sección, de un título al siguiente, citan el #137. El fallo dice el fichero y la línea: se añade la decisión al #137 y se cita. No mira si el #137 la tiene de verdad, ni reconoce la fecha tope escrita con otras palabras.
- **`pnpm check:web` vigila también que `packages/ui` guarde solo lo que usan las pantallas** (pregunta 146 del plan). Tras las pruebas de la web, con su cobertura, `apps/web/check-ui-package.ts` falla si un componente del paquete no lo importan dos recorridos, si una rama o una función del paquete no la recorre ninguna prueba de la web, o si una historia del paquete no la pinta igual ninguna prueba de la web. Se arregla bajando el componente al `ui/` de su único recorrido, escribiendo la prueba de la página que falta o quitando el estado que ninguna pantalla usa, con su historia. El detalle está en `docs/agents/web.md`, «Lo que vigila la CI en el paquete de componentes UI». Corre en la comprobación de la web, que se lanza también cuando una PR toca el paquete.
- **La API se comprueba con su `uv.lock` tal cual.** Si no está al día con el `pyproject.toml`, la CI falla en vez de rehacerlo: se arregla con `uv lock`.
- **El tipo de una PR lo dice el ticket que enlaza,** con `Closes #<número>` o `Part of #<número>`, por cómo empieza su título (pregunta 91 del plan). El nombre de la rama no cuenta: lo pone el propio agente. Una PR que no enlaza ningún ticket no cambia ninguna ruta protegida.
- **El interruptor no tiene ticket.** Lo cambia una PR que no toca ningún otro fichero, para que no vaya escondido en otra.
- **`pr-rules.yml` corre con la copia de `main`** del workflow, de sus scripts y de la lista de rutas. Una PR que los cambia se juzga con los de antes. El código de la PR se lee con git y no se ejecuta nunca.
- **GitHub bloquea `pull_request_target` en un repositorio público,** salvo que una política de Actions lo permita. La de este repositorio se lo permite solo a `pr-rules.yml` y a `criteria.yml`, y está en Settings → Actions → Policies. Un workflow nuevo con ese evento no arranca hasta que David lo añada a la política.
- **Una prueba desactivada** es una saltada, una pendiente o por arreglar, una marcada como fallo esperado o una enfocada, que deja fuera a las demás: `it.skip`, `it.todo`, `test.fixme`, `it.fails`, `test.fail`, `it.only`, `@pytest.mark.skip`, `@pytest.mark.xfail` y sus variantes. En Playwright, también la que se desactiva desde dentro: `testInfo.skip()`, `testInfo.fixme()`, `testInfo.fail()`, `test.info().skip()`, `test.info().fixme()` y `test.info().fail()`, con o sin condición. Se mira el árbol entero de la PR: se empieza en cero y se sigue en cero.
- **Una regla se salta solo con un comentario que la nombra y dice por qué.** En la web y en el paquete, `// eslint-disable-next-line <regla> -- <por qué>`: lo exige `@eslint-community/eslint-plugin-eslint-comments`, que rechaza también un `eslint-disable` sin regla. En su CSS, `/* stylelint-disable-next-line <regla> -- <por qué> */`, que exige Stylelint. En la API, `# noqa: <código>  # <por qué>` y `# type: ignore[<código>]  # <por qué>`: el código lo exige ruff, y el motivo, `apps/api/tools/lint_comments.py`. Los ejemplos están en `web.md` y `server.md`, «Saltarse una regla».
- **Un aviso del lint hace fallar la comprobación de su parte.** ESLint corre con `--max-warnings 0`, y ni ruff ni mypy distinguen un aviso de un error.
- **Las acciones de GitHub van fijadas por su commit,** con la versión en un comentario.

## Los mutantes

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
- **Lo que tardan, medido el 14 de diciembre:** los 70 de los permisos, unos 50 segundos en local y 52 en la CI de la PR #178; los 126 de todo el dominio, unos 90 segundos en local. Crecen con el dominio y con sus pruebas de ruta.
- **Vivo es todo lo que no muere:** uno que sobrevive, uno sin pruebas, uno sospechoso o uno sin comprobar. Muerto es el que mata una prueba, el que agota el tiempo y el que rechazan los tipos.
- **mutmut no muta lo que está fuera de una función,** como la tabla `ALLOWED` de los permisos. Y hasta el #116 nada comprueba esa tabla: el ejecutor de la matriz aún no está conectado al código, y una fila cambiada en ella pasa toda la CI.

### Los de la web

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

### Los vivos que se aceptan

Están en `apps/api/accepted_mutants.toml`, cada uno con la función que cambia, la línea de antes, la de después y su porqué. La herramienta imprime cada mutante nuevo en esa forma.

- **Un mutante vivo que no está en la lista es nuevo,** y falla.
- **Dos mutantes idénticos cuentan como dos.** La lista acepta tantos como entradas iguales tenga, y uno más que los aceptados es nuevo.
- **Uno de la lista que ya no sobrevive también falla,** con el aviso de quitarlo: si se quedara, escondería a uno nuevo con la misma mutación.
- **Se cierran como una especificación:** lo propone Fable en primer plano, lo revisa David, y lo cambia la PR de un ticket «Especificación:». Un agente de fondo que ve sobrevivir uno nuevo no lo acepta: o escribe la prueba que falta, o lo deja comentado en el ticket.
- **El ticket de la noche** se titula «Mutantes vivos nuevos en el dominio del servidor». Mientras está abierto, la noche siguiente le añade solo los que no tiene. No lleva fecha en el tablero: la CI no tiene permiso sobre él.

## El lanzador de agentes

`pnpm agents:launch <número> [resumen-en-ingles]`, en `scripts/agents/`. Lo usa la sesión de primer plano.

- **Se niega** si el ticket no lleva `ready-for-agent`, si tiene bloqueos abiertos, si sus notas no dicen un modelo de partida conocido o si ya hay en marcha tantas sesiones como el tope de `scripts/agents/config.json`.
- **Crea la copia de trabajo** en `.claude/worktrees/ticket-<número>`, con la rama `ticket/<número>-<resumen>` desde `origin/main`. Sin resumen, lo saca del título.
- **No crea ninguna base de datos.** Cada copia de trabajo ya tiene las suyas: la API les pone un nombre que sale de la ruta de la copia, dentro del único PostgreSQL que levanta `pnpm check:api` con `apps/api/compose.yaml`.
- **Arranca la sesión** con `claude -p`, el ticket como encargo y el modelo de su tipo: «El más capaz», Opus con esfuerzo alto, y «El intermedio», Sonnet con esfuerzo medio. Le pone Node 24 delante en el PATH, `BACKLINE_BACKGROUND=1` y, solo a un ticket «Entorno:» o «Esqueleto:», `BACKLINE_GUARDS=1`.
- **Arranca solo con la configuración del proyecto:** `--setting-sources project`, `--strict-mcp-config` y `scripts/agents/mcp.json`, que solo tiene Chrome DevTools, para comparar lo construido con la foto, y Penpot, para leer los nodos de la ficha como pide `docs/agents/contract-photo.md`. **El navegador de los agentes es uno propio:** Chrome DevTools abre un Chrome sin ventana (`--headless`) con un perfil temporal (`--isolated`), que se borra al cerrarlo, y no se conecta a ninguno que ya esté abierto en la máquina, así que no alcanza las sesiones que haya iniciadas en él (#454). No hereda el resto de servidores MCP, los conectores, los plugins, las skills, los hooks ni los ajustes de David: Vercel, por ejemplo, despliega y enseña variables de entorno. Con ellos, el primer turno pasaba de 24.000 tokens a 46.000 (pregunta 171 del plan). Lo mismo al reanudarla.
- **Manda abrir con Read las guías de las partes que cita el ticket.** Las saca de las rutas entre comillas del ticket, salvo las de `docs/`, con la tabla de `.claude/hooks/lib/parts.ts`: la web, `web.md`; el paquete UI, `contract-photo.md`; la API, `server.md`; las salvaguardas, `guards.md`. `pnpm agents:guides` mide si las sesiones del registro las abrieron (ticket 231): los ficheros que tocó cada una salen de su rama y, cuando ya está borrada, de su PR. Las que no tienen ni una cosa ni la otra salen contadas aparte.
- **Avisa, sin negarse, si «Qué leer antes» del ticket cita `docs/discovery/05-plan.md`.** El plan guarda el porqué; lo que un agente necesita para construir va en las guías.
- **Pasa el ticket a En curso** en el tablero.
- **Lleva un techo de gasto:** `--max-budget-usd`, el de su modelo, 10 $ con Opus y 3 $ con Sonnet, unas tres veces la media de cada uno en el registro del 11 al 18 de diciembre. Lo mismo vale para la revisión externa. Cada vuelta de arreglo tiene su techo entero, no comparte el de la sesión: como al reanudar Claude Code informa el coste de toda la sesión, el flag recibe el techo del modelo más lo que la sesión ya lleva gastado según el registro. Los valores están en `budgetUsd` de `scripts/agents/config.json`, el único sitio donde se cambian. Al alcanzarlo, Claude Code corta la sesión: la ejecución queda en el registro con `budgetReached`, distinto de un atasco (`returned`), y `pnpm agents:summary` la cuenta aparte, en su línea de «techo de gasto», que solo sale si hubo alguna. El lanzador sigue su camino normal: mira la CI de la PR, si hay, y la pasa a David si no está lista.
- **La sesión no pide permisos:** corre con `--permission-mode bypassPermissions`. La frenan los hooks, y lo que entra en `main` lo frenan la CI y la regla de `main`. Lo aprobó David el 10 de diciembre, al revisar la PR #107.

### El encargo para la nube

`pnpm agents:cloud-prompt <número> [resumen-en-ingles]` escribe por la salida el encargo de un ticket para una sesión en la nube, sin lanzar nada ni cambiar el ticket ni el tablero. Nombra las guías como el lanzador local y pide sacar la rama `ticket/<número>-<resumen>` de `origin/main`, porque el clon de la nube puede venir viejo. Sin resumen, lo saca del título.

### La revisión externa

Toda PR de una rama `ticket/*` se revisa antes de que llegue a David, la abra un agente local, uno en la nube o una sesión de primer plano (preguntas 156, 174 a 177 y 178 del plan). La revisión la hace la nube; arregla lo que pide quien escribió la PR, que tiene su conversación.

**Cómo salta.** Es una tarea programada de claude.ai que salta cuando la cuenta de David abre una PR contra `main` desde una rama `ticket/`, y con cada push a esa PR: lo filtra la tarea. Lo que hay que dar de alta para crearla está en `scripts/agents/cloud-tasks.md`.

- **Salta también con cada push** porque una PR que se abre con la CI en rojo no se revisa, y sin otro evento se quedaría sin revisión cuando su CI pasara a verde (pregunta 178). Con una PR ya revisada, `cloud.ts` termina enseguida: cada push cuesta unos segundos de una sesión de Haiku.
- **Dos sesiones pueden revisar la misma PR** si llega un push mientras la primera espera a la CI: las dos ven la PR sin revisar. Quedan dos reviews, y el lanzador lee la última. Es raro y solo cuesta una revisión de más.

- **La sesión de la tarea solo lanza una orden,** desde una copia de `main`: `node scripts/agents/cloud.ts <PR>`. Del contexto de GitHub solo toma el número de la PR. La revisión la hace una sesión anidada con solo la configuración del proyecto, porque toda sesión en la nube de la cuenta de David lleva cargadas sus skills, y la anidada no las ve.
- **`cloud.ts` vuelve a comprobar la PR** y no revisa:
  - una PR que no va contra `main`;
  - la de una rama de otro repositorio;
  - una PR que ya tiene su revisión externa;
  - una PR con la CI en rojo.
- **Espera a la CI** hasta que termina el check `ci`, el que pide la regla de `main`. Revisa el commit cuya CI ha pasado: si la PR cambia mientras espera, vuelve a esperar. Si no se sabe cómo acaba la CI, lo comenta en la PR.

**Cómo revisa.**

- **Es una sesión nueva,** sin la conversación del agente, con Opus y esfuerzo alto. No es de fondo: el freno al terminar no vuelve a lanzar las comprobaciones.
- **Corre en una copia limpia de `main`,** sin rama, que se crea con `git worktree add --detach` en la carpeta temporal y se borra al terminar, también si la revisión falla. Así sus instrucciones y su configuración son las de `main` y no las de la rama que revisa, que el agente puede cambiar.
- **Lee la PR sin `gh`:** en la nube `gh` solo llega a la API REST, y `gh pr view` no va por ella. `cloud.ts` lee antes el título y la descripción de la PR y su ticket y los deja en esa copia; el código lo lee con `git diff` y `git show origin/<rama>:<ruta>`.
- **Es de solo lectura:** solo tiene los ficheros de esa copia, `git show`, `git log` y `git diff`. Corre con `--permission-mode dontAsk`, que niega todo lo demás, y solo con la configuración del proyecto. Niega además, de forma explícita, la carpeta personal, cualquier orden con `--output`, con la que git escribe lo que enseña en un fichero, y `git diff --no-index`, que lee cualquier fichero.
- **Puede consultar skills de expertos, cargadas bajo demanda.** Si la variable `BACKLINE_REVIEW_SKILLS` nombra carpetas de skills, separadas por `:`, se copian esas carpetas, y solo esas, a un plugin temporal, que la revisión carga con `--plugin-dir` y que se borra al terminar. Al empezar, la revisión ve solo la descripción de cada una, e invoca la del lado que toca la PR cuando le hace falta.
  - **Son versiones escritas para revisar,** sin nombres ni nada personal, del repositorio de skills de David, que la tarea clona solo en esas carpetas.
  - **Se deja fuera, diciéndolo en la salida,** una carpeta sin `SKILL.md` o con un enlace dentro, porque un enlace podría llevar a cualquier cosa de David. La salida dice también cuándo la revisión va sin expertos.
  - **La review es pública.** `BACKLINE_REVIEW_HIDE` lista separadas por `,` las palabras que nunca pueden llegar a ella, que se cambian por «un experto», con o sin tilde y en cualquier caja.
  - **Las dos variables van en un entorno de claude.ai propio de la tarea,** «Backline Revisión», porque una tarea no admite variables. Nunca van en el que comparten los agentes en la nube.
  - **Una regla de permiso no limita `Skill`:** con `dontAsk`, la sesión invoca cualquier skill que tenga cargada. Con solo la configuración del proyecto, esas son las del proyecto, las de Claude Code y las del plugin.
- **Lee las pruebas, pero no las ejecuta:** las ejecuta la CI, que ya está en verde cuando empieza.
- **Su encargo son los pasos 1 y 2 de `.claude/skills/external-reviewer/SKILL.md`:** qué busca, en qué orden, y cada hallazgo comprobado en el código, con su `fichero:línea` y su gravedad. La skill no cambia: sigue siendo la que David invoca a mano.
- **Tiene un tiempo máximo y un techo de gasto** (el de Opus, `budgetUsd`). El tiempo es `reviewMinutes` en `scripts/agents/config.json`: pasado ese tiempo se para y cuenta como una revisión sin informe.

**Qué deja.** El informe va a la PR como una review de tipo comentario, sobre el commit que revisó, también cuando no encuentra nada o no da informe. Un informe más largo que el límite de GitHub se recorta, y la review lo dice. Al final del informe lleva una marca, que GitHub no enseña, con cuántos hallazgos hay de cada gravedad. Una review solo cuenta como la externa si lleva la marca y es de la cuenta de David: cualquiera puede publicar una review en un repositorio público.

**Cómo marca David si un hallazgo era cierto.** El comentario de la review numera los hallazgos, y la marca del final guarda su gravedad en ese orden. David escribe en la propia PR un comentario con líneas como `real 1 3` o `falso 2`, sin abrir nada más. Reglas:

- **Solo cuentan los comentarios de la cuenta de David** posteriores a la review: cualquiera puede comentar en un repositorio público. Si marca dos veces el mismo hallazgo, vale la última.
- **Un hallazgo sin marca está «sin juzgar»,** no es real. Tampoco se pueden marcar las reviews anteriores a esta marca, que no numeran: cuentan como sin juzgar.
- **`pnpm agents:summary` enseña la precisión** por gravedad, con reales/falsos/sin juzgar y el porcentaje de reales sobre los juzgados. Este número mide; qué hacer con él lo decide David.

**Quién arregla.**

- **El agente de fondo de un lanzamiento.** Cuando su sesión termina con la PR abierta y la CI en verde, el lanzador espera la review de la nube, hasta `reviewWaitMinutes`, más que lo que puede durar la revisión, mirándola cada `pollSeconds`. Mientras espera no ocupa hueco del tope. Si la review tiene hallazgos bloqueantes o que hay que arreglar, reanuda al agente con `pnpm agents:resume`, pasándole el id de la review. Los detalles no se arreglan solos: quedan para David.
- **La sesión de primer plano,** en la PR que hace con David.
- **Hay una sola revisión por PR.** Ni la vuelta que arregla ni un relanzamiento a mano tras la revisión de David, como el del paso 5 de la skill, esperan otra: una ejecución sin vuelta en una rama que ya tuvo ejecuciones de su ticket cuenta como la vuelta siguiente.

**La tarjeta del tablero** vuelve a En curso en cuanto termina la sesión, porque el flujo de serie del tablero la pasa a En revisión al enlazarse la PR. Pasa a En revisión cuando la PR está lista para David: si la revisión no deja nada que arreglar, o cuando la vuelta que arregla termina con la CI en verde. Si esa vuelta termina en rojo, se queda en En curso. Lo que no pasa por la revisión va a David como antes:

- una PR con la CI en rojo pasa a En revisión sin revisar;
- un ticket con `agent-stuck` se queda en Bloqueado;
- pasan a En revisión la PR cuya review no llega a tiempo, la PR cuyo agente no se puede reanudar, por ejemplo porque no hay hueco, y la PR cuyo número no se puede leer;
- si no se sabe cómo acaba la CI, porque no termina en una hora o `gh` no responde, la PR lleva un comentario que lo dice y pasa a En revisión.

**Qué cuesta cada PR de ticket:** la sesión de la tarea, con Haiku, que espera, y una revisión con Opus y esfuerzo alto. La primera, sobre una PR de documentación, tardó cuatro minutos.

**Se apaga desactivando la tarea** en https://claude.ai/code/routines. Se vuelve a crear con `scripts/agents/cloud-tasks.md`. Con la tarea apagada, el lanzador no recibe review y pasa la PR a David cuando se le acaba la espera.

**Las esperas se configuran** en `scripts/agents/config.json`: `pollSeconds` entre dos miradas a la CI o a las reviews, `reviewMinutes` para la revisión y `reviewWaitMinutes` para esperarla, que deja margen a la nube antes y después de revisar. Las pruebas usan otro fichero, que nombra `BACKLINE_AGENTS_CONFIG`, con esperas cortas.

### Reanudar un agente

`pnpm agents:resume <número>`. Lo usa la sesión de primer plano cuando David pide cambios al revisar la PR de un ticket, y el lanzador cuando la revisión externa encuentra algo que arreglar. Una sesión de fondo no se reanuda a mano: sin las variables del lanzador correría como una de primer plano.

- **Se niega** si no existe la copia de trabajo del ticket, si el registro no guarda ningún `sessionId` suyo, si su rama no tiene una PR abierta, si la PR no tiene ningún comentario ni revisión posterior a su último commit o si ya hay en marcha tantas sesiones como el tope.
- **Reanuda con `claude -p --resume`** la sesión de la última ejecución del ticket, con su modelo, su esfuerzo, su copia de trabajo y el mismo entorno y modo de permisos que al lanzarlo, que salen de `lib/session.ts` y `run.ts`.
- **El encargo** le manda leer los comentarios y las revisiones de la PR posteriores a su último commit, hacer eso y nada más, y empujar a la misma rama sin abrir otra PR. Cuando lo reanuda el lanzador tras la revisión externa, el encargo nombra solo esa review, por su id, y le prohíbe seguir cualquier otro comentario de la PR o del ticket.
- **El freno al terminar empieza de cero** en cada vuelta: vuelve a tener sus tres intentos, también si la sesión se atascó antes.

### El registro

Cada ejecución, y cada reanudación, deja un fichero en `.claude/runs/` de la copia principal, fuera de git: el ticket, su tipo, el modelo, la duración y el coste que informa Claude Code, las veces que la frenó un hook, contadas en su transcripción (`hookBlocks`), y, de cada una, en `blocks`: el hook (`pre-tool-use`, `post-tool-use` o `stop`), el paso de la sesión en que ocurrió (el turno del agente, desde el 1), la orden o la ruta que negó y el motivo, la primera línea de lo que dijo el hook sin lo que cambia de un freno a otro (el intento, el fichero) y, en el freno al terminar, con las comprobaciones que fallaron. Una orden que lee un secreto guarda solo la ruta del secreto, nunca lo que habría leído; un freno al terminar no niega ninguna orden y no guarda `denied`. Guarda también si la CI de la PR salió verde tal como la dejó el agente y si el ticket volvió a David con `agent-stuck`. Los registros anteriores no tienen `blocks`: solo el número, y el resumen los cuenta aparte, sin motivo conocido. Un lanzamiento revisado guarda además cuántos hallazgos de cada gravedad encontró la revisión externa, o por qué no los hay: `no report` si la review no llegó a tiempo y `no PR number` si no se pudo leer el número de la PR. Una review sin informe cuenta como sin hallazgos: su marca dice cero de cada gravedad. Una reanudación apunta además su vuelta de revisión, la primera es la 1, y guarda solo el coste y los frenos que añade: Claude Code informa los de la sesión entera. `pnpm agents:summary` lo resume por semanas en los tres números del plan, en los frenos agrupados por hook y por motivo, con cuántos hay de cada uno, y en los hallazgos de la revisión externa por ticket: bloqueantes, que hay que arreglar y detalles, o «sin revisión», y su precisión por gravedad, según lo que David ha marcado en la PR. El coste de un ticket suma todas sus vueltas, que cuentan en la semana en que se lanzó, y «PR verdes a la primera» mira solo el lanzamiento. Además compara modelos por tipo de ticket, el prefijo de su título: por cada pareja de tipo y modelo con su esfuerzo, ejecuciones, coste y duración medios, PR verdes a la primera, tickets con `agent-stuck` y frenos de los hooks por ejecución. Las reanudaciones suman su coste, su duración y sus frenos al lanzamiento de su ticket, y una pareja con menos de tres ejecuciones lo dice en su fila.

## Lo que estas capas no cubren

- **El puerto de depuración se niega con una lista de patrones, que no cubre todos los atajos:** `:9222` en una palabra de la orden, `/dev/tcp/…/9222`, y el `9222` suelto tras `nc`, `ncat`, `netcat` o `telnet`. No se aplica a una orden de `git`, `gh` o `grep`, que así puede citar la dirección en un commit o en una PR y buscarla; lo que vaya encadenado con ella sí se niega. Solo mira la terminal: nada impide que el navegador propio del agente abra esa dirección. No ve el puerto escrito en una variable, dentro de un script o de un here-document, ni otro puerto de depuración. Y un navegador propio quita el camino directo, pero no aísla la máquina: para eso haría falta ejecutar la sesión en un entorno aislado.
- **Una ruta protegida que se escribe con un script,** como `node -e "require('node:fs').writeFileSync(…)"`, no la niega el hook antes de actuar: no sabe qué escribe un programa. La ve el freno al terminar, que no deja acabar a una sesión de fondo sin permiso. A una con `BACKLINE_GUARDS=1` y el interruptor abierto la deja acabar solo si lo escrito es una ruta de la configuración que vigila. Lo muestran las pruebas «when a background agent writes a protected path with a script», en `.claude/hooks/test/stop.test.ts`.
- **La configuración de los tipos no está en la lista:** el plan protege la de las pruebas, el lint, los hooks y la CI.
- **La configuración de mutmut tampoco:** vive en `apps/api/pyproject.toml`, donde un agente tiene que poder añadir dependencias. Y un comentario `# pragma: no mutate` deja una línea sin mutantes, igual que `// Stryker disable` en la web. Las dos cosas las ve David al revisar.
- **Los scripts `check` de la web y del paquete tampoco:** viven en sus `package.json`, donde un agente tiene que poder añadir dependencias. El `package.json` de la raíz sí está, porque lanza las guardas del servidor.
- **Una PR que enlaza un ticket que no es el suyo:** la CI se fía del enlace. Lo ve David al revisar.
- **Un agente que quiera hacer trampa a propósito** tiene la misma cuenta de GitHub que David. Estas capas frenan el atajo de un agente atascado, no un ataque. Lo que manda es la CI, que corre con la copia de `main`, y la revisión de David al fusionar.
