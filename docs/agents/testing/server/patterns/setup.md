# El `conftest.py` raíz y el aislamiento

## Solo hay un `conftest.py` (61)

Es `apps/api/tests/conftest.py`, la raíz de las pruebas del servidor. Está protegido: el agente no lo toca. Decidido (61).

| Ofrece | Qué es | Para qué |
|---|---|---|
| `client` | Un `TestClient` de FastAPI | Llamar a la API |
| `clock` | Un `FixedClock` de `app/adapters/clock.py`, que empieza en el 1 de enero de 2030 a las 12:00 UTC | Fijar y adelantar la hora: [dates.md](dates.md) |
| `outbox` | Un `Outbox` de `app/adapters/email.py` | Ver qué correos salieron: [email.md](email.md) |
| `web_proxy_secret` | El secreto que la API comparte con la web, ya puesto en la API. La prueba recibe su valor | Mandarlo en la cabecera `X-Web-Proxy-Secret`, o mandar otro, para probar el origen detrás del proxy |
| `empty_web_proxy_secret` | La API con `WEB_PROXY_SECRET` puesta y vacía | Probar que un secreto vacío cuenta como «sin secreto» |
| `secure_cookies` | La API marca la cookie de sesión `Secure`, como en el despliegue, y `client` va por https para devolverla. Se pide junto a `client` | Probar la cookie del despliegue |
| El aislamiento | Sin nombre: se aplica solo | Tablas vacías antes de cada prueba, y la API sin `WEB_PROXY_SECRET` ni `SECURE_COOKIES` aunque el terminal las tenga |

**Para probar que la cookie es `Secure` por configuración,** la petición que la recibe va por http, con la dirección entera: `client.post("http://testserver/sign-in/code", …)`. Por https, `Secure` saldría también si la API lo dedujera de cómo llega la petición, y la prueba no vería esa regresión. Las demás peticiones de la prueba siguen por https, para que `client` devuelva la cookie.

La API que recibe `client` usa ese reloj y esa bandeja, y una base de datos de esta copia de trabajo.

**Si te falta algo en él,** no lo añadas ni crees otro. Coméntalo en el ticket y ponle la etiqueta `agent-stuck`.

La CI rechaza un `conftest.py` fuera de la raíz, y `dependency_overrides`, `monkeypatch`, `unittest.mock` y `freeze_time` fuera de él, también escritos como texto, y `getfixturevalue`, que pide un fixture por su nombre.

## El aislamiento (59)

Decidido (59).

| Qué | Cómo |
|---|---|
| Base de datos | Una sola instancia de PostgreSQL en Docker, compartida por todas las copias de trabajo (`apps/api/compose.yaml`). Cada copia crea sus propias bases dentro, con un nombre que sale de su carpeta |
| Migraciones | De verdad, una vez por sesión de pruebas, sobre una base recién creada |
| Tablas | Se vacían antes de cada prueba |
| Transacción por prueba | No: esconde los fallos de `commit` |
| Paralelo | Las pruebas no corren en paralelo dentro de una copia de trabajo |

## Síncrono (58)

Decidido (58). Las rutas son `def`. Las pruebas usan `TestClient` de FastAPI. No hay complemento asíncrono ni pruebas `async def`.

## Dónde va cada prueba (68)

Decidido (68). El tipo de prueba arriba, y el recorrido dentro de las rutas. Las dos carpetas cuelgan de `apps/api/tests/`.

| Carpeta | Qué contiene |
|---|---|
| `routes/<recorrido>/` | Las pruebas de ruta, un fichero por operación: `routes/deal/test_cancel_deal.py`. La primera es `routes/health/test_read_health.py` |
| `domain/` | Las tablas unitarias del dominio |

El recorrido de una operación es su etiqueta en el contrato OpenAPI, y el fichero se llama como la operación. La operación se llama como la función de su ruta: `def read_health` es `read_health`. Cada carpeta lleva su `__init__.py`, vacío. No es probar por capa: ninguna capa tiene pruebas por obligación. No hay pruebas de repositorio: una consulta se prueba por su ruta (69).

## Dónde van tus ayudas

**Una ayuda es una función normal** que la prueba importa. No es una fixture ni va en un `conftest.py`. Decidido (61).

```python
# ✅ una función normal, importada donde se usa
from tests.session import sign_in
```

Una ayuda vive en un módulo de `apps/api/tests/` que se llama por lo que hace, como `tests/session.py` para `sign_in`. Los constructores y las factorías van en `tests/builders.py`. Ninguno de los dos existe todavía: los crea la primera prueba que los necesite.

## Lo que la CI rechaza

| Qué | Dónde |
|---|---|
| Pedir la hora al sistema | Fuera del adaptador del reloj |
| `now()` | En el SQL |
| Importar un repositorio o el controlador de la base de datos | En una prueba de ruta (solo lo importa el módulo de constructores) |
| `dependency_overrides`, `monkeypatch`, `unittest.mock`, `freeze_time`, también como texto, y `getfixturevalue` | Fuera del `conftest.py` raíz |
| Un `conftest.py` | Fuera de la raíz |
