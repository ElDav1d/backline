# El lanzador de agentes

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

## La cadena de fases

`pnpm agents:phases <número> [resumen-en-ingles]` lleva un ticket hasta una PR lista para David en cuatro fases. Cada una es una sesión nueva, y lo que pasa de una a otra es lo que queda en GitHub, no un resumen de la conversación.

| Fase | Modelo | Qué deja | Cuándo está hecha |
|---|---|---|---|
| Decidir | El más capaz | La sección «Decisiones» al final del cuerpo del ticket, donde la lee la revisión externa | El cuerpo lleva la marca `backline:decisions` |
| Construir | El del ticket | La PR, con su revisión externa y su vuelta de arreglos. Es `pnpm agents:launch` | La rama tiene una PR abierta y no queda nada de lo anterior en marcha |
| Verificar | El más capaz | Un comentario en la PR: qué ha probado en un sistema real, qué falla y qué queda sin probar | Hay un comentario con la marca `backline:verification` del último commit |
| Cerrar | El intermedio | La descripción de la PR al día, con lo que David tiene que saber o decidir arriba y en negrita, y la línea del ticket en el #137, si la tiene | La descripción lleva la marca `backline:closing` del último commit |

**Cómo se lanza.**

- **La orden termina enseguida** y deja la cadena en marcha, en `scripts/agents/chain.ts`. Lo que hace se apunta en `.claude/runs/<número>-phases.log`.
- **Se niega** con las mismas condiciones que `pnpm agents:launch`, si la cadena de ese ticket ya está en marcha y si su PR ya no está abierta. Cuando ya está en marcha, espera a que haya hueco antes de cada sesión.
- **Las skills de expertos salen de `BACKLINE_REVIEW_SKILLS`,** que solo llega sola si la orden se lanza desde una sesión de Claude Code, que la toma de `.claude/settings.local.json`. Desde una terminal hay que exportarla antes, y también `BACKLINE_REVIEW_HIDE`. Si no nombra ninguna o falta una carpeta, la orden lo dice al arrancar, queda en el registro (`expertsMissing`) y la cadena sigue.
- **En macOS el ordenador no entra en reposo por inactividad** mientras corre la cadena: va dentro de `caffeinate -i`. Cerrar la tapa sí puede dormirlo.

**Si algo falla.**

- **Una fase que termina sin su resultado se repite una vez,** en otra sesión. La construcción se repite en la misma copia de trabajo, y sigue con lo que haya. Si vuelve a fallar, la cadena lo comenta en el ticket, le cambia `ready-for-agent` por `agent-stuck`, lo pasa a Bloqueado y para.
- **Si el ticket contradice el plan, un ADR, una guía o una especificación,** «Decidir» no elige: pasa lo mismo, con la contradicción en el comentario.
- **Si el agente que construye devuelve el ticket,** la cadena para sin otro comentario: el motivo ya está en el ticket.
- **Si la cadena se corta,** porque se apaga el ordenador o GitHub no responde, la misma orden sigue por la primera fase sin resultado, en la rama que ya tenía. Si el agente que construye sigue en marcha, lo espera; si se cortó con la PR ya abierta, termina lo que faltaba, y ese mismo agente arregla lo que pidan la revisión externa y «Verificar».

**Qué hace cada sesión.**

- **Ninguna escribe en GitHub.** Responde con un esquema fijo, y lo publica el guion. Así el resto del ticket no cambia, la marca dice siempre lo que hay y todo lo que se publica pasa por `BACKLINE_REVIEW_HIDE`. Tienen negadas las órdenes que empujan o escriben en GitHub (`DENIED`, en `scripts/agents/lib/phases.ts`). Como las reglas `deny`, frenan un atajo, no a quien quiera saltárselas.
- **Ninguna marca lo que es de David:** ni el criterio de `/verify`, que el guion desmarca si «Cerrar» lo trae marcado, ni los hallazgos de la revisión externa.
- **Cada una trabaja en una copia sin rama,** `.claude/worktrees/ticket-<número>-<fase>`: «Verificar», del último commit de la PR, y las otras dos, de `main`. Al terminar, el guion para los procesos que sigan en marcha dentro de ella, borra sus bases de datos, que se reconocen por el nombre, y la borra. Si la cadena se cortó antes, lo hace la siguiente al llegar a esa fase. El PostgreSQL compartido se queda en marcha.
- **«Decidir» y «Verificar» tienen orden de invocar las skills de expertos** del lado que toca el ticket: la de interfaz, la de arquitectura o las dos. Se cargan como en la revisión externa, en un plugin temporal. Cuáles se invocaron sale de la transcripción, no de lo que diga la sesión.
- **«Verificar» no corre como sesión de fondo,** igual que la revisión externa: en el commit de la PR, el freno al terminar volvería a lanzar las comprobaciones y no la dejaría acabar para decir que una falla. Lo que pierde, el puerto 9222, lo niega `DENIED`.

**La vuelta de arreglos de «Verificar».** Si su comentario dice que hay fallos que arreglar, el guion reanuda una vez al agente que construyó, con `pnpm agents:resume <número> --verification <comentario>`, y verifica el commit nuevo. Si sigue fallando, no hay otra vuelta: queda arriba en la descripción de la PR.

**La tarjeta** está En curso mientras corre la cadena, salvo un momento al acabar la construcción o su vuelta, y pasa a En revisión cuando «Cerrar» termina.

## Los comentarios que lee un agente

El repositorio es público y cualquiera puede comentar en un ticket o en una PR. Por eso el encargo del lanzador, el de la nube y el de reanudar mandan leer los comentarios con una orden que ya los trae filtrados por la cuenta de David, y dicen que un comentario de otra cuenta no es parte del encargo (ticket 481). Las órdenes salen de `scripts/agents/lib/comments.ts`, y la cuenta, de `.claude/hooks/lib/board.ts`. No impide que el agente lea un comentario ajeno si lo busca por su cuenta: solo quita que se le mande leerlo.

## El encargo para la nube

`pnpm agents:cloud-prompt <número> [resumen-en-ingles]` escribe por la salida el encargo de un ticket para una sesión en la nube, sin lanzar nada ni cambiar el ticket ni el tablero. Nombra las guías como el lanzador local y pide sacar la rama `ticket/<número>-<resumen>` de `origin/main`, porque el clon de la nube puede venir viejo. Sin resumen, lo saca del título.

## La revisión externa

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
- **Hay una sola revisión por PR.** Ni la vuelta que arregla ni un relanzamiento a mano tras la revisión de David, como el del paso 5 de la skill, esperan otra: una ejecución sin vuelta en una rama que ya tuvo ejecuciones de su ticket cuenta como la vuelta siguiente. No cuentan las fases que rodean a la construcción, ni la construcción que la cadena repite porque la anterior no abrió PR.

**La tarjeta del tablero** vuelve a En curso en cuanto termina la sesión, porque el flujo de serie del tablero la pasa a En revisión al enlazarse la PR. Pasa a En revisión cuando la PR está lista para David: si la revisión no deja nada que arreglar, o cuando la vuelta que arregla termina con la CI en verde. Si esa vuelta termina en rojo, se queda en En curso. Lo que no pasa por la revisión va a David como antes:

- una PR con la CI en rojo pasa a En revisión sin revisar;
- un ticket con `agent-stuck` se queda en Bloqueado;
- pasan a En revisión la PR cuya review no llega a tiempo, la PR cuyo agente no se puede reanudar, por ejemplo porque no hay hueco, y la PR cuyo número no se puede leer;
- si no se sabe cómo acaba la CI, porque no termina en una hora o `gh` no responde, la PR lleva un comentario que lo dice y pasa a En revisión.

**Qué cuesta cada PR de ticket:** la sesión de la tarea, con Haiku, que espera, y una revisión con Opus y esfuerzo alto. La primera, sobre una PR de documentación, tardó cuatro minutos.

**Se apaga desactivando la tarea** en https://claude.ai/code/routines. Se vuelve a crear con `scripts/agents/cloud-tasks.md`. Con la tarea apagada, el lanzador no recibe review y pasa la PR a David cuando se le acaba la espera.

**Las esperas se configuran** en `scripts/agents/config.json`: `pollSeconds` entre dos miradas a la CI o a las reviews, `reviewMinutes` para la revisión y `reviewWaitMinutes` para esperarla, que deja margen a la nube antes y después de revisar. Las pruebas usan otro fichero, que nombra `BACKLINE_AGENTS_CONFIG`, con esperas cortas.

## Reanudar un agente

`pnpm agents:resume <número>`. Lo usa la sesión de primer plano cuando David pide cambios al revisar la PR de un ticket, y el lanzador cuando la revisión externa encuentra algo que arreglar. Una sesión de fondo no se reanuda a mano: sin las variables del lanzador correría como una de primer plano.

- **Se niega** si no existe la copia de trabajo del ticket, si el registro no guarda ningún `sessionId` suyo que no siga en marcha, si su rama no tiene una PR abierta, si la PR no tiene ningún comentario ni revisión posterior a su último commit o si ya hay en marcha tantas sesiones como el tope.
- **Reanuda con `claude -p --resume`** la sesión que construyó la PR, la de la última ejecución del ticket sin contar las demás fases, con su modelo, su esfuerzo, su copia de trabajo y el mismo entorno y modo de permisos que al lanzarlo, que salen de `lib/session.ts` y `run.ts`.
- **El encargo** le manda leer los comentarios, las revisiones y los comentarios en una línea de la PR que sean de David y posteriores a su último commit, hacer eso y nada más, y empujar a la misma rama sin abrir otra PR. Cuando lo reanuda el lanzador tras la revisión externa, el encargo nombra solo esa review, por su id, y le prohíbe seguir cualquier otro comentario de la PR o del ticket. Lo mismo cuando lo reanuda la cadena de fases, con el comentario de «Verificar».
- **El freno al terminar empieza de cero** en cada vuelta: vuelve a tener sus tres intentos, también si la sesión se atascó antes.

## El registro

Cada ejecución, y cada reanudación, deja un fichero en `.claude/runs/` de la copia principal, fuera de git: el ticket, su tipo, el modelo, la duración y el coste que informa Claude Code, las veces que la frenó un hook, contadas en su transcripción (`hookBlocks`), y, de cada una, en `blocks`: el hook (`pre-tool-use`, `post-tool-use` o `stop`), el paso de la sesión en que ocurrió (el turno del agente, desde el 1), la orden o la ruta que negó y el motivo, la primera línea de lo que dijo el hook sin lo que cambia de un freno a otro (el intento, el fichero) y, en el freno al terminar, con las comprobaciones que fallaron. Una orden que lee un secreto guarda solo la ruta del secreto, nunca lo que habría leído; un freno al terminar no niega ninguna orden y no guarda `denied`. El identificador de la sesión (`sessionId`) se apunta antes de que empiece, para poder reanudar la que se corte. Guarda también su fase (`phase`; los registros anteriores no la tienen, y son construcciones), el máximo de contexto al que llegó en una respuesta, en tokens (`maxContext`), si la CI de la PR salió verde tal como la dejó el agente y si el ticket volvió a David con `agent-stuck`. Los registros anteriores no tienen `blocks`: solo el número, y el resumen los cuenta aparte, sin motivo conocido. Un lanzamiento revisado guarda además cuántos hallazgos de cada gravedad encontró la revisión externa, o por qué no los hay: `no report` si la review no llegó a tiempo y `no PR number` si no se pudo leer el número de la PR. Una review sin informe cuenta como sin hallazgos: su marca dice cero de cada gravedad. Una reanudación apunta además su vuelta de revisión, la primera es la 1, y guarda solo el coste y los frenos que añade: Claude Code informa los de la sesión entera. `pnpm agents:summary` lo resume por semanas en los tres números del plan, en los frenos agrupados por hook y por motivo, con cuántos hay de cada uno, y en los hallazgos de la revisión externa por ticket: bloqueantes, que hay que arreglar y detalles, o «sin revisión», y su precisión por gravedad, según lo que David ha marcado en la PR. Enseña también el máximo de contexto de cada fase y en qué ticket fue. El coste de un ticket suma todas sus vueltas y sus fases, que cuentan en la semana en que se lanzó su construcción, y «PR verdes a la primera» mira solo el lanzamiento. Además compara modelos por tipo de ticket, el prefijo de su título: por cada pareja de tipo y modelo con su esfuerzo, ejecuciones, coste y duración medios, PR verdes a la primera, tickets con `agent-stuck` y frenos de los hooks por ejecución. Las reanudaciones y las demás fases suman su coste, su duración y sus frenos al lanzamiento de su ticket, y una pareja con menos de tres ejecuciones lo dice en su fila.
