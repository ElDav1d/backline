# Git y las PR

Cómo se trabaja con ramas, commits y PR en este repositorio.

## Un ticket, una rama, una PR

- **Cada ticket se hace en su propia rama y en su propia copia de trabajo,** y termina en una PR contra `main`.
- **La rama se llama** `ticket/<número>-<resumen-corto>`, en inglés y con guiones.
- **Antes de empezar, comprueba que el ticket está libre:** lleva la etiqueta `ready-for-agent` y no tiene bloqueos abiertos. Cómo se mira está en `docs/agents/issue-tracker.md`.
- **Una PR hace lo que pide su ticket y nada más.** Si encuentras otra cosa que arreglar, déjala anotada en un comentario del ticket.

## Lo que un agente no hace nunca

- Fusionar una PR. Solo fusiona David.
- Empujar a `main`.
- Forzar un push.
- Saltarse los hooks de git.
- Escribir, desde una sesión de fondo, en una ruta protegida: las especificaciones, la foto del contrato y lo que las vigila, que es la configuración de las pruebas, del lint, de los hooks y de la CI, y lo que decide cómo se despliega: `render.yaml`, `apps/web/vercel.json` y `apps/api/Dockerfile`. La lista, y el permiso que tiene un ticket de entorno, están en `docs/agents/guards.md`.
- Leer o escribir un secreto.

Los hooks y la CI impiden todo esto. Si uno te frena, no busques otro camino: es que el cambio no te corresponde.

## Los commits

- **En inglés,** con la forma `tipo(ámbito): resumen`, como los que ya hay en el historial.
- **Todo commit hecho desde una sesión de agente lleva su línea de coautoría.** Sin ella lo rechaza el hook de git, que instala `pnpm install`.
- **Un commit, un cambio que se entiende solo.**

## La PR

- **El título, en inglés,** con la misma forma que un commit.
- **La descripción enlaza el ticket** con `Closes #<número>`, o con `Part of #<número>` si no lo termina. La CI lee ese enlace para saber qué tipo de PR es: sin él, una PR que toca una ruta protegida falla.
- **Dice qué se ha comprobado y cómo,** criterio a criterio del ticket. Si algo no se ha podido comprobar, lo dice.
- **Copia cada criterio del ticket tal cual,** en una línea `- [x]` si la PR lo cumple y `- [ ]` si no. Vale igual con `Closes #<número>` que con `Part of #<número>`. Al fusionarse la PR, la CI marca en el ticket los criterios que coinciden letra por letra, y señala en un comentario de la PR los que no coinciden.
- **En una PR de interfaz,** las capturas de cada historia junto a las de la foto del contrato las saca la CI y las deja en un comentario de la PR. La PR no tiene que adjuntarlas.
- **Una PR que cambia lo que una pantalla lee de la API o le envía pasa por `/verify` antes de fusionarse.** Lo lanza David, porque un agente no puede: Claude Code reserva esa orden a quien la escribe. El agente copia el criterio del ticket sin marcar, y eso no le impide usar `Closes #<número>`. David lo marca en la descripción de la PR cuando lo ha hecho.
- **No da nada por hecho con la CI en rojo.**

## Cuando el ticket no se puede terminar

- **Si falta la foto del contrato de una pantalla, o algo dentro de ella,** no se para: se construye provisional, como dice `docs/agents/contract-photo.md`, «Lo que la foto no dice todavía».
- **Si las comprobaciones siguen en rojo,** una sesión de fondo no puede terminar. Al tercer intento, el propio hook comenta en el ticket qué falla, le cambia la etiqueta a `agent-stuck` y deja terminar.
- **Si el ticket contradice un ADR, una guía o una especificación,** no elijas tú. Coméntalo y cámbiale la etiqueta a `agent-stuck`.

## Dos tickets a la vez

Los puntos de choque entre tickets que corren en paralelo son las migraciones y el contrato de la API. Solo un ticket con migración está en marcha a la vez, y eso está escrito como bloqueo en el ticket.

**Para lo demás, las sesiones se hablan.** Si tu ticket y otro que está en marcha tocan lo mismo, las dos sesiones se comunican para entregar lo mejor posible, como harían dos equipos distintos de una misma organización. El caso más común son dos pantallas que necesitan el mismo componente UI.

Cómo se comunican dos sesiones está pendiente. Lo fija el lanzador de agentes.
