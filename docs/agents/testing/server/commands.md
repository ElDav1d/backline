# Comandos y flujo de trabajo

## Los comandos

Las pruebas necesitan el PostgreSQL de Docker. Su imagen se baja del espejo `mirror.gcr.io`, no de Docker Hub, que desde la nube responde 429 (pregunta 242 del plan). `pnpm check:api` lo levanta solo; para lanzarlas sueltas, levántalo antes con `docker compose up -d --wait` dentro de `apps/api/`. Es una sola instancia para todas las copias de trabajo, y si ya está levantada no hace nada.

| Qué | Comando | Desde |
|---|---|---|
| Todo: formato, lint, tipos, guardas, contrato, pruebas y ensayo de las migraciones | `pnpm check:api` | La raíz |
| Las guardas de las pruebas y de las migraciones, una a una | `uv run python -m tools.system_time`, `tools.server_tests`, `tools.route_bodies` y `tools.migration_kinds` | `apps/api/` |
| Todas las pruebas | `uv run pytest` | `apps/api/` |
| Un solo fichero | `uv run pytest tests/routes/health/test_read_health.py` | `apps/api/` |
| Las que coinciden con un nombre | `uv run pytest -k read_health` | `apps/api/` |
| Las especificaciones ejecutables (`docs/agents/specs.md`) | `uv run pytest tests/specs` | `apps/api/` |
| Regenerar el contrato guardado | `pnpm contract:api` | La raíz |
| Comprobar que el contrato está al día | `uv run python -m tools.contract --check` | `apps/api/` |
| Ensayar las migraciones: cada una de ida y de vuelta, comparando el esquema de antes con el de después, y luego la cadena entera | `uv run python -m tools.migrations` | `apps/api/` |
| Crear una migración | `uv run alembic revision -m "create deal" --rev-id 0002`, con el número siguiente. Escribe a mano su ida y su vuelta | `apps/api/` |

No inventes un comando ni una ruta de carpeta. Si hace falta uno y no está aquí, déjalo comentado en el ticket con `agent-stuck`.

## El flujo, en pasos

```
1. Leer el criterio del ticket
   ↓ (de él sale la prueba)

2. Comprobar qué constructores y ayudas existen
   ↓ (solo escribes el que falte y esta prueba necesite)

3. La prueba de ruta
   ↓ (ROJO: falla, la operación no existe)

4. El código
   ↓ (VERDE: lo mínimo para que pase)

5. Reordenar hacia el dominio
   ↓ (la prueba de ruta no se rompe)

6. Una tabla unitaria del dominio, si dos pruebas de ruta serían iguales salvo en los valores
   ↓ (67: casos en tabla)

7. Lanzar todas las pruebas y las comprobaciones
   ↓ (en verde, sin desactivar ninguna)

8. Si hay migración: la ensaya la CI. Si cambia el contrato: regenerarlo
   ↓ (70)

9. La PR
   (ver `docs/agents/git.md`)
```

## Si algo no encaja

| Situación | Qué haces |
|---|---|
| Te falta algo en el `conftest.py` raíz | Comentario en el ticket y `agent-stuck` |
| El ticket contradice una regla de esta guía | Comentario en el ticket y `agent-stuck` |
| Una página pendiente cubre tu caso | Comentario en el ticket y `agent-stuck` |
