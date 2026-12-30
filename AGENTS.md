# backline

Nombre provisional. Reparte y concreta el equipo compartido de un concierto entre las bandas que tocan esa noche. El plan de construcción está en `docs/discovery/05-plan.md`.

Este fichero es un índice.

## Las partes y sus comandos

| Parte | Carpeta | Dependencias | Comprobarla entera |
|---|---|---|---|
| La web | `apps/web/` | pnpm | `pnpm check:web` |
| El paquete de componentes UI | `packages/ui/` | pnpm | `pnpm check:ui` |
| La API | `apps/api/` | `uv` | `pnpm check:api` |
| Las salvaguardas y el lanzador de agentes | `.claude/hooks/`, `.githooks/`, `.github/` y `scripts/agents/` | pnpm, en la raíz | `pnpm check:guards` |
| Las pruebas de extremo a extremo | `e2e/` | pnpm | `pnpm check:e2e` |

- **Se lanzan desde la raíz.** `pnpm check` comprueba las cinco. El comando de cada una de las tres primeras ejecuta, en orden, formato, lint, tipos y pruebas, y se para en el primer fallo. El de la web comprueba además que sus tipos de la API siguen al contrato y que el paquete de componentes UI guarda solo lo que usan las pantallas. El de la API comprueba además el contrato guardado y ensaya las migraciones. El de las salvaguardas ejecuta tipos y pruebas. El de extremo a extremo, formato y tipos: sus pruebas corren tras cada despliegue, y el guion de la demo, en un trabajo aparte de la CI de cada PR.
- **Para empezar en un clon recién hecho:** `nvm use`, `pnpm install` y `pnpm check`. `uv` instala solo el Python y las dependencias de la API la primera vez, y `pnpm install` instala el hook de git. Las pruebas de la API necesitan Docker en marcha: `pnpm check:api` levanta su PostgreSQL.
- **Antes de dar una PR por lista, la web se compila con `pnpm check:web`,** como en la CI, y sin la API. El service worker, que se genera detrás, lo compila el guion de la demo: `pnpm --filter e2e test:demo`.
- **Para arreglar el formato:** `pnpm prettier --write .` dentro de la web o del paquete, y `uv run ruff format` dentro de la API.
- **Para ver los componentes UI:** `pnpm --filter ui storybook`. Cómo se escribe una historia, en `docs/agents/contract-photo.md`.
- **Cómo lanzar una sola prueba** está en la guía de pruebas de cada lado.
- **Para lanzar los mutantes:** `pnpm mutants:permissions` o `pnpm mutants:domain` en el servidor, y `pnpm mutants:web` en el modelo de la web. Cuándo corren en la CI, en `docs/agents/guards/mutants.md`.
- **Para arrancar la API en local:** `docs/agents/server.md`. **Cómo se despliega:** `docs/agents/server/deploy.md`.
- **Para cargar o borrar los conciertos de ejemplo:** `docs/agents/server.md`, «Los conciertos de ejemplo».
- **Para llevar un ticket hasta una PR lista para David:** `pnpm agents:phases <número> [resumen-en-ingles]`. Decide, construye, verifica y cierra, cada fase en una sesión nueva; si se corta, la misma orden sigue donde estaba. Cómo funciona, en `docs/agents/guards/launcher.md`, «La cadena de fases».
- **Para lanzar un agente de fondo sobre un ticket:** `pnpm agents:launch <número> [resumen-en-ingles]`. Para uno en la nube, `pnpm agents:cloud-prompt <número> [resumen-en-ingles]` escribe su encargo. `pnpm agents:summary` resume el registro de ejecuciones en los tres números de cada semana. Cómo funcionan, en `docs/agents/guards/launcher.md`.

Las versiones están fijadas, y cada herramienta rechaza otra:

| Herramienta | Versión | Dónde se fija |
|---|---|---|
| Node | 24 | `.nvmrc` y `engines` del `package.json` raíz |
| pnpm | 11.29.0 | `packageManager` del `package.json` raíz |
| Python | 3.14 | `apps/api/.python-version` y `requires-python` |
| `uv` | 0.13 | `required-version` de `apps/api/pyproject.toml` |

## Guías

Lee la que toca tu ticket antes de empezar. Son cortas.

| Si vas a tocar | Lee |
|---|---|
| El código de la API | `docs/agents/server.md` |
| El despliegue o los secretos | `docs/agents/server/deploy.md` |
| El código de la web o del paquete de componentes UI | `docs/agents/web.md` |
| Cualquier prueba | `docs/agents/testing.md` |
| Una rama, un commit o una PR | `docs/agents/git.md` |
| Un hook, la lista de rutas protegidas o el interruptor | `docs/agents/guards.md` |
| La CI | `docs/agents/guards/ci.md` |
| Un componente UI o una pantalla | `docs/agents/contract-photo.md` |
| Leer sin cobertura: el service worker, lo guardado o una pantalla que se lee sin señal | `docs/agents/offline.md` |
| Los permisos, una migración con datos, una página pública o los eventos | `docs/agents/specs.md` |

## Las reglas que no se rompen

- No fusionas, no empujas a `main`, no fuerzas un push y no te saltas los hooks.
- No escribes en las especificaciones, en la foto del contrato ni en lo que las vigila.
- No desactivas una prueba ni la cambias para que pase.
- No das el trabajo por terminado con las comprobaciones en rojo.
- No construyes nada que el ticket no pida: ni un comportamiento, ni un estado, ni una opción «por si acaso», ni una abstracción antes de que haga falta.
- Si el ticket contradice un ADR, una guía o una especificación, no eliges tú: lo comentas en el ticket y le pones la etiqueta `agent-stuck`.

## Agent skills

### Issue tracker

Los tickets y la especificación viven en GitHub Issues. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Tres etiquetas: `ready-for-agent`, `ready-for-human` y `agent-stuck`. Ver `docs/agents/triage-labels.md`.

### Domain docs

Un solo contexto: `GLOSSARY.md` en la raíz y las decisiones en `docs/adr/`. Ver `docs/agents/domain.md`.
