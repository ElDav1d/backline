# Las salvaguardas locales

Qué frena a un agente en su máquina, antes de que la CI diga la última palabra. El razonamiento está en `docs/discovery/05-plan.md`, sección «Las salvaguardas, en capas».

## Las capas

| Capa | Cuándo corre | Qué hace | Dónde está |
|---|---|---|---|
| Antes de actuar | Antes de cada orden de terminal y de cada lectura o escritura de un fichero | Niega fusionar una PR, empujar a `main`, forzar un push, saltarse los hooks de git y leer un secreto. En una sesión de fondo, niega también escribir en una ruta protegida | `.claude/hooks/pre-tool-use.ts` |
| Al editar | Después de cada fichero editado | Formato y lint de ese fichero. Avisa solo de los problemas que no estaban tras la edición anterior del mismo fichero | `.claude/hooks/post-tool-use.ts` |
| Al terminar | Cuando una sesión de fondo da su turno por terminado | Lanza `pnpm check:<parte>` de cada parte tocada y mira que no haya cambiado ninguna ruta protegida. En rojo, no deja parar | `.claude/hooks/stop.ts` |
| Al hacer commit | En cada commit | Exige la línea de coautoría si el commit sale de una sesión de agente | `.githooks/commit-msg` |

- **Los hooks de Claude Code se cargan solos** desde `.claude/settings.json`, también en una sesión en la nube.
- **El hook de git lo instala `pnpm install`** en un clon recién hecho. En un clon que ya estaba instalado, `pnpm run prepare`. Queda en la carpeta de git que comparten todas las copias de trabajo, y desde ahí llama al `.githooks/commit-msg` de la copia donde se hace el commit.
- **Funcionan en cualquier copia de trabajo,** no solo en la carpeta principal.
- **Están escritos en TypeScript,** y Node 24 los ejecuta tal cual, sin compilar. Por eso solo llevan sintaxis que se borra: ni `enum` ni `namespace`, y los `import` con su extensión `.ts`.
- **Se comprueban con `pnpm check:guards`:** primero los tipos, con `tsc --noEmit` y el `tsconfig.json` de la raíz, y después las pruebas. Hay un intento probado de cada negativa.
- **No pasan por ESLint ni por Prettier.** `tsc` hace de lint, con los avisos de variables y parámetros sin usar y de funciones que no devuelven en todos los caminos (pregunta 88 del plan).

## Primer plano y fondo

Una sesión es de fondo si se cumple una de estas tres cosas:

| Cómo se lanzó | Qué la delata |
|---|---|
| Con `claude --bg` | La variable `CLAUDE_JOB_DIR`, que pone Claude Code |
| En la nube | `CLAUDE_CODE_REMOTE=true`, que pone Claude Code |
| Con `claude -p` | `BACKLINE_BACKGROUND=1`, que tiene que poner quien la lanza: Claude Code no la marca |

En una sesión de primer plano David está delante. Las negativas, el aviso al editar y la línea de coautoría valen igual. Las rutas protegidas y el freno al terminar, no.

## Las rutas protegidas

La lista está en `.claude/hooks/lib/protected.ts`.

| Qué | Rutas | Quién las escribe de fondo |
|---|---|---|
| Las especificaciones | `specs/` | Nadie |
| La foto del contrato | `contract-photo/` | Nadie |
| El interruptor | `.claude/guard-switch.json` | Nadie |
| La configuración que vigila: los hooks, la CI, el formato, el lint y las pruebas | `.claude/settings.json`, `.claude/hooks/`, `.githooks/`, `.github/` y los ficheros de configuración de Prettier, ESLint, ruff, Vitest y pytest | Solo una sesión con permiso, y con el interruptor abierto |

- **Una ruta queda protegida desde que existe en `main`.** El ticket que la crea puede crearla.
- **El permiso lo da quien lanza la sesión,** con `BACKLINE_GUARDS=1`, y solo a un ticket titulado «Entorno:» o «Esqueleto:». Un agente no puede dárselo: las variables de su sesión no se cambian desde dentro, y el hook niega la orden que lo intenta.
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

## El lanzador de agentes

`pnpm agents:launch <número> [resumen-en-ingles]`, en `scripts/agents/`. Lo usa la sesión de primer plano.

- **Se niega** si el ticket no lleva `ready-for-agent`, si tiene bloqueos abiertos, si sus notas no dicen un modelo de partida conocido o si ya hay en marcha tantas sesiones como el tope de `scripts/agents/config.json`.
- **Crea la copia de trabajo** en `.claude/worktrees/ticket-<número>`, con la rama `ticket/<número>-<resumen>` desde `origin/main`. Sin resumen, lo saca del título.
- **Crea su base de datos,** `backline_ticket_<número>`, en un solo PostgreSQL 18 en Docker, el contenedor `backline-postgres`, y se la da a la sesión en `DATABASE_URL`.
- **Arranca la sesión** con `claude -p`, el ticket como encargo y el modelo de su tipo: «El más capaz», Opus con esfuerzo alto, y «El intermedio», Sonnet con esfuerzo medio. Le pone Node 24 delante en el PATH, `BACKLINE_BACKGROUND=1` y, solo a un ticket «Entorno:» o «Esqueleto:», `BACKLINE_GUARDS=1`.
- **Pasa el ticket a En curso** en el tablero.

Cada ejecución deja un fichero en `.claude/runs/` de la copia principal, fuera de git: el ticket, su tipo, el modelo, la duración y el coste que informa Claude Code, las veces que la frenó un hook, contadas en su transcripción, si la CI de la PR salió verde tal como la dejó el agente y si el ticket volvió a David con `agent-stuck`. `pnpm agents:summary` lo resume por semanas en los tres números del plan.

## Lo que estas capas no cubren

- **La configuración de los tipos no está en la lista:** el plan protege la de las pruebas, el lint, los hooks y la CI.
- **Los scripts `check` tampoco:** viven en los `package.json`, donde un agente tiene que poder añadir dependencias.
- **Un agente que quiera hacer trampa a propósito** tiene la misma cuenta de GitHub que David. Estas capas frenan el atajo de un agente atascado, no un ataque. Lo que manda es la CI, que corre con la copia de `main`, y la revisión de David al fusionar.
