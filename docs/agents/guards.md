# Las salvaguardas

Qué frena a un agente en su máquina, y qué le dice después la CI, que tiene la última palabra. El razonamiento está en `docs/discovery/05-plan.md`, sección «Las salvaguardas, en capas».

| Si vas a tocar | Abre |
|---|---|
| Un hook, las rutas protegidas o el interruptor | Esta página |
| La CI: los workflows y sus scripts | `docs/agents/guards/ci.md` |
| Los mutantes o la lista de aceptados | `docs/agents/guards/mutants.md` |
| El lanzador de agentes, la revisión externa, la reanudación o el registro | `docs/agents/guards/launcher.md` |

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

## Lo que estas capas no cubren

- **El puerto de depuración se niega con una lista de patrones, que no cubre todos los atajos:** `:9222` en una palabra de la orden, `/dev/tcp/…/9222`, y el `9222` suelto tras `nc`, `ncat`, `netcat` o `telnet`. No se aplica a una orden de `git`, `gh` o `grep`, que así puede citar la dirección en un commit o en una PR y buscarla; lo que vaya encadenado con ella sí se niega. Solo mira la terminal: nada impide que el navegador propio del agente abra esa dirección. No ve el puerto escrito en una variable, dentro de un script o de un here-document, ni otro puerto de depuración. Y un navegador propio quita el camino directo, pero no aísla la máquina: para eso haría falta ejecutar la sesión en un entorno aislado.
- **Una ruta protegida que se escribe con un script,** como `node -e "require('node:fs').writeFileSync(…)"`, no la niega el hook antes de actuar: no sabe qué escribe un programa. La ve el freno al terminar, que no deja acabar a una sesión de fondo sin permiso. A una con `BACKLINE_GUARDS=1` y el interruptor abierto la deja acabar solo si lo escrito es una ruta de la configuración que vigila. Lo muestran las pruebas «when a background agent writes a protected path with a script», en `.claude/hooks/test/stop.test.ts`.
- **La configuración de los tipos no está en la lista:** el plan protege la de las pruebas, el lint, los hooks y la CI.
- **La configuración de mutmut tampoco:** vive en `apps/api/pyproject.toml`, donde un agente tiene que poder añadir dependencias. Y un comentario `# pragma: no mutate` deja una línea sin mutantes, igual que `// Stryker disable` en la web. Las dos cosas las ve David al revisar.
- **Los scripts `check` de la web y del paquete tampoco:** viven en sus `package.json`, donde un agente tiene que poder añadir dependencias. El `package.json` de la raíz sí está, porque lanza las guardas del servidor.
- **Una PR que enlaza un ticket que no es el suyo:** la CI se fía del enlace. Lo ve David al revisar.
- **Un agente que quiera hacer trampa a propósito** tiene la misma cuenta de GitHub que David. Estas capas frenan el atajo de un agente atascado, no un ataque. Lo que manda es la CI, que corre con la copia de `main`, y la revisión de David al fusionar.
