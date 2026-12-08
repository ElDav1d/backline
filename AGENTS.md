# backline

Nombre provisional. Reparte y concreta el equipo compartido de un concierto entre las bandas que tocan esa noche. El plan de construcción está en `docs/discovery/05-plan.md`.

Este fichero es un índice. Los comandos de cada parte los añade el primer ticket del entorno.

## Guías

Lee la que toca tu ticket antes de empezar. Son cortas.

| Si vas a tocar | Lee |
|---|---|
| El código de la API | `docs/agents/server.md` |
| El código de la web o del paquete de bases | `docs/agents/web.md` |
| Cualquier prueba | `docs/agents/testing.md` |
| Una rama, un commit o una PR | `docs/agents/git.md` |
| Una base del sistema de diseño o una pantalla | `docs/agents/contract-photo.md` |
| Los permisos, una migración con datos, una página pública o los eventos | `docs/agents/specs.md` |

## Las reglas que no se rompen

- No fusionas, no empujas a `main`, no fuerzas un push y no te saltas los hooks.
- No escribes en las especificaciones, en la foto del contrato ni en lo que las vigila.
- No desactivas una prueba ni la cambias para que pase.
- No das el trabajo por terminado con las comprobaciones en rojo.
- No construyes nada que el ticket no pida: ni un comportamiento, ni un estado, ni una opción «por si acaso», ni una abstracción antes de que haga falta.
- Si el ticket contradice un ADR, una guía o una especificación, no eliges tú: lo comentas en el ticket y le pones la etiqueta `ready-for-human`.

## Agent skills

### Issue tracker

Los tickets y la especificación viven en GitHub Issues. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Dos etiquetas: `ready-for-agent` y `ready-for-human`. Ver `docs/agents/triage-labels.md`.

### Domain docs

Un solo contexto: `GLOSSARY.md` en la raíz y las decisiones en `docs/adr/`. Ver `docs/agents/domain.md`.
