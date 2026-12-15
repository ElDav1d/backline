# Migraciones y contrato

Decidido (pregunta 70 del plan). Los comandos están en [commands.md](commands.md).

| Qué | Dónde |
|---|---|
| Las migraciones | `apps/api/migrations/versions/`, una por fichero, numeradas: `0001_baseline.py` |
| El contrato guardado | `apps/api/openapi.json` |

## Una migración no lleva prueba propia del agente

La ensaya la CI.

| Qué comprueba la CI | Cómo |
|---|---|
| Que sube y baja | Aplica la migración y su vuelta atrás |
| Que la vuelta atrás deja el esquema como estaba | Compara un volcado del esquema de antes de subir cada migración con uno de después de bajarla, sin mirar el orden de las columnas de cada tabla: una columna que se borra y vuelve, vuelve al final |
| Si toca datos | Clasifica la migración por sus sentencias |

- **Es estructura:** crear una tabla, un índice o una columna opcional, que admite nulos y no trae ninguna restricción ni valor por defecto. Cuenta solo lo que hace la migración al subir.
- **Cualquier otra cosa cuenta como tocar datos:** modificar o borrar filas, quitar o renombrar una columna, cambiar un tipo, añadir una restricción a una tabla que ya existe, con `constraint` o sin él, o añadir una columna que pone un valor en las filas que ya están, con un valor por defecto, admita nulos o no, con un tipo `serial` de cualquier tamaño (`smallserial`, `serial`, `bigserial`, `serial2`, `serial4` o `serial8`), o con un valor calculado de otras columnas (`generated` en SQL, `sa.Computed` en Alembic).

| Caso | Qué haces |
|---|---|
| Solo estructura | Nada más: la CI la ensaya |
| Toca datos | Necesita su fila en la especificación de migraciones, que no escribes tú (`docs/agents/specs.md`): `specs/migrations.csv`, con su número en la columna `migration`. Si no existe, déjalo comentado en el ticket con `agent-stuck` |

En qué caso está tu migración no lo decides tú: lo decide el guion.

## El contrato guardado

- **Tiene que coincidir con el que genera el código.** La CI lo comprueba.
- **Se regenera con su comando y nunca se edita a mano.** El comando es `pnpm contract:api`, desde la raíz.
- **Si tu rama choca con otra en ese fichero,** rebasa y regenera. No lo mezcles a mano.
- **La CI etiqueta sola la PR que cambia el contrato,** con `contract-changed`. No tienes que avisarlo tú.

## Lo que no se hace

- Escribir una prueba para una migración.
- Editar el contrato guardado a mano, o resolver a mano un conflicto en él.
