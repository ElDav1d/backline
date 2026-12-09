# El `conftest.py` raíz y el aislamiento

Los nombres y las carpetas de esta página son ilustrativos: todavía no hay código del servidor. Las carpetas las fija el #21: pendiente del #21.

## Solo hay un `conftest.py` (61)

Es el de la raíz de las pruebas del servidor. Lo crea el #21 y después está protegido: el agente no lo toca. Decidido (61).

| Ofrece | Para qué |
|---|---|
| El cliente (`client`) | Llamar a la API con `TestClient` |
| El reloj fijado (`clock`) | Fijar y adelantar la hora |
| La bandeja de salida del correo (`outbox`) | Ver qué correos salieron |
| El aislamiento | Tablas vacías antes de cada prueba |

**Si te falta algo en él,** no lo añadas ni crees otro. Coméntalo en el ticket y ponle la etiqueta `ready-for-human`.

La CI rechaza un `conftest.py` fuera de la raíz, y `dependency_overrides`, `monkeypatch`, `unittest.mock` y `freeze_time` fuera de él.

## El aislamiento (59)

Decidido (59).

| Qué | Cómo |
|---|---|
| Migraciones | De verdad, una vez por sesión de pruebas |
| Tablas | Se vacían antes de cada prueba |
| Transacción por prueba | No: esconde los fallos de `commit` |
| Paralelo | Las pruebas no corren en paralelo dentro de una copia de trabajo |

## Síncrono (58)

Decidido (58). Las rutas son `def`. Las pruebas usan `TestClient` de FastAPI. No hay complemento asíncrono ni pruebas `async def`.

## Dónde va cada prueba (68)

Decidido (68). El tipo de prueba arriba, y el recorrido dentro de las rutas. Dónde cuelga esta carpeta dentro de la API: pendiente del #21.

| Carpeta | Qué contiene |
|---|---|
| `routes/<recorrido>/` | Las pruebas de ruta, un fichero por operación: `routes/deal/test_cancel_deal.py` |
| `domain/` | Las tablas unitarias del dominio |

El recorrido de una operación es su etiqueta en el contrato OpenAPI, y el fichero se llama como la operación. No es probar por capa: ninguna capa tiene pruebas por obligación. No hay pruebas de repositorio: una consulta se prueba por su ruta (69).

## Dónde van tus ayudas

**Una ayuda es una función normal** que la prueba importa. No es una fixture ni va en un `conftest.py`. Decidido (61).

```python
# ✅ una función normal, importada donde se usa
from tests.helpers import sign_in
```

La ruta del módulo es ilustrativa: pendiente del #21.

## Lo que la CI rechaza

| Qué | Dónde |
|---|---|
| Pedir la hora al sistema | Fuera del adaptador del reloj |
| `now()` | En el SQL |
| Importar un repositorio o el controlador de la base de datos | En una prueba de ruta (solo lo importa el módulo de constructores) |
| `dependency_overrides`, `monkeypatch`, `unittest.mock`, `freeze_time` | Fuera del `conftest.py` raíz |
| Un `conftest.py` | Fuera de la raíz |
