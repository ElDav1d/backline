# Las tareas de la revisión externa en la nube

Son dos tareas programadas de claude.ai, de la cuenta de David, que saltan con eventos de GitHub. Aquí está todo lo que hay que dar de alta para volver a crearlas. Cómo funcionan, qué cuestan y cómo se apagan está en `docs/agents/guards.md`, «La revisión externa en la nube».

Las dos tienen lo mismo, salvo el evento y el encargo:

- **Entorno:** «Backline Cloud Agents», el de los agentes en la nube, con Docker, Node 24, pnpm y `uv`.
- **Modelo:** Haiku. La sesión de la tarea solo lanza una orden y espera: el trabajo lo hace la sesión anidada que lanza `scripts/agents/cloud.ts`, con su propio modelo.
- **Herramientas:** solo `Bash`.
- **Conectores:** ninguno.
- **Repositorios:**
  - `ElDav1d/backline`, entero.
  - El repositorio de skills de David, solo con las carpetas `reviewers/ui`, `reviewers/architecture` y `reviewers/agent-environment`. Solo lo necesita la revisión.
- **Variables de entorno**, puestas en la tarea y fuera de git:
  - `BACKLINE_REVIEW_SKILLS`: las rutas de esas tres carpetas en el clon, separadas por `:`. Solo la revisión.
  - `BACKLINE_REVIEW_HIDE`: las mismas palabras que en `.claude/settings.local.json` de David. Solo la revisión.

## La revisión

- **Nombre:** «backline: revisión externa».
- **Evento:** `pull_request.opened`, con dos filtros: `pr.base_branch` igual a `main` y `pr.head_branch` que empiece por `ticket/`.
- **Encargo:**

```text
Eres quien lanza la revisión externa de una PR. No la lees ni la revisas tú: solo lanzas una orden y esperas a que termine.

1. Saca el número de la PR del contexto de GitHub que acompaña a este mensaje. Si no lo hay, termina diciéndolo.
2. En la carpeta del clon de backline, deja la copia en main, porque la orden tiene que ser la de main y no la de la rama de la PR: `git fetch --quiet origin main && git switch --quiet --detach origin/main`.
3. Lanza `node scripts/agents/cloud.ts review <número>` con la salida a un fichero. Puede tardar más de una hora, porque espera a que termine la CI: lánzala en segundo plano y mira cada pocos minutos si ha terminado, hasta que termine.
4. Termina con las últimas líneas de su salida.

No escribas nada en GitHub, no cambies ningún fichero y no hagas nada más.
```

## El arreglo

- **Nombre:** «backline: arreglo tras la revisión externa».
- **Evento:** `pull_request_review.submitted`. No admite filtros: salta con cada review de cualquier PR, y `cloud.ts fix` termina enseguida si no es la revisión externa de una rama `ticket/*`, si ya hubo una vuelta o si no hay nada que arreglar.
- **Encargo:**

```text
Eres quien lanza la vuelta de arreglos tras la revisión externa de una PR. No la lees ni la arreglas tú: solo lanzas una orden y esperas a que termine.

1. Saca el número de la PR del contexto de GitHub que acompaña a este mensaje. Si no lo hay, termina diciéndolo.
2. En la carpeta del clon de backline, deja la copia en main, porque la orden tiene que ser la de main y no la de la rama de la PR: `git fetch --quiet origin main && git switch --quiet --detach origin/main`.
3. Lanza `node scripts/agents/cloud.ts fix <número>` con la salida a un fichero. Puede tardar más de una hora: lánzala en segundo plano y mira cada pocos minutos si ha terminado, hasta que termine.
4. Termina con las últimas líneas de su salida.

No escribas nada en GitHub, no cambies ningún fichero y no hagas nada más.
```
