# El reloj

El reloj y sus métodos son los reales. El «se busca» de los ejemplos es ilustrativo.

El reloj es un puerto. Las pruebas fijan y adelantan la hora con el reloj de prueba, que ofrece el `conftest.py` raíz. Decidido (57).

## Por qué no `freeze_time`

No se usa `freeze_time` ni ninguna librería que pare el reloj del sistema: no engaña a PostgreSQL. La CI rechaza `freeze_time` fuera del `conftest.py` raíz.

## `now()` en el SQL

La hora entra en cada consulta como parámetro. Ninguna consulta ni valor por defecto usa `now()`. La CI lo rechaza en el SQL, y también pedir la hora al sistema fuera del adaptador del reloj.

## Cómo se usa

El reloj de prueba es la fixture `clock`, un `FixedClock` de `app/adapters/clock.py`. Empieza en el 1 de enero de 2030 a las 12:00 UTC, y la API que recibe `client` lo usa.

| Qué | Cómo |
|---|---|
| Fijar la hora | `clock.set(datetime(2030, 1, 10, tzinfo=UTC))` |
| Adelantarla | `clock.advance(days=3)`. También admite `hours` y `minutes` |
| Leerla | `clock.now()` |
| Probar un plazo | Adelantar el reloj hasta pasar la fecha, y leer por HTTP |

**Un plazo se prueba sin esperar.** Lo que depende de una fecha se calcula al leer: el estado sale de comparar sus fechas con el reloj. No hay tarea programada que esperar.

## Un «se busca» que vence

```python
def test_returns_expired_wanted_when_deadline_has_passed(client, outbox, clock):
    clock.set(datetime(2030, 1, 1, tzinfo=UTC))
    wanted = WantedBuilder().with_deadline(datetime(2030, 1, 10, tzinfo=UTC)).save()
    sign_in(client, outbox, "band@example.test")

    clock.advance(days=10)
    read = client.get(f"/wanted/{wanted.id}")

    assert read.status_code == 200
    assert read.json()["state"] == "expired"
```

Antes de adelantar el reloj, la misma lectura devolvería `open`.

```python
# ❌ Esperar de verdad, o parar el reloj del sistema
time.sleep(10)
with freeze_time("2030-01-10"):
    ...
```
