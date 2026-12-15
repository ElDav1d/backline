# Pruebas unitarias del dominio

Los nombres de los ejemplos son ilustrativos. Las pruebas van en `apps/api/tests/domain/`, y el dominio está en `apps/api/app/domain/`.

Unitarias solo en el dominio. Decidido (D-plan).

## Cuándo sí y cuándo no (67)

Decidido (67). La prueba de ruta es la norma. Se escribe una unitaria cuando la respuesta a esta pregunta es sí:

> ¿Cubrir estos casos desde la ruta pediría varias pruebas de ruta casi iguales?

| Respuesta | Qué se hace |
|---|---|
| Sí | Una unitaria del dominio, con los casos en una tabla |
| No | Basta la prueba de ruta |

**«Casi iguales» significa iguales salvo en los valores.** La CI rechaza dos pruebas de un fichero de ruta que quedan idénticas al borrar sus valores, y también `parametrize` en una prueba de ruta: las dos cosas son una tabla del dominio.

La prueba de ruta sigue comprobando un caso de principio a fin. No se repite en una prueba propia lo que ya cubre una fila de la matriz de permisos.

## En qué momento del ciclo

Al reordenar hacia el dominio, cuando aparece la regla con sus bordes. La prueba de ruta se escribió antes, en rojo, y no se rompe.

## Qué forma tienen

Decidido (67). La CI lo comprueba, salvo el nombre.

- Solo importan del dominio: ni casos de uso ni adaptadores. Hay dos excepciones: `pytest`, para la tabla, y la biblioteca estándar de Python, para los valores de las filas, como fechas y decimales. Aceptado por David el 15 de diciembre.
- No reciben nada de la preparación común: ni cliente, ni reloj, ni bandeja.
- Funciones puras, sin preparación: ni base de datos, ni constructores que guarden, ni cliente.
- Una tabla con `pytest.mark.parametrize`, un borde por fila.
- Si la regla depende de la hora, llega como argumento. El dominio no pide la hora al sistema.
- El nombre dice la regla (P2).

## Un ejemplo con un plazo

```python
@pytest.mark.parametrize(
    ("now", "expected"),
    [
        (datetime(2030, 1, 9, 23, 59, tzinfo=UTC), "open"),
        (datetime(2030, 1, 10, 0, 0, tzinfo=UTC), "expired"),
        (datetime(2030, 1, 10, 0, 1, tzinfo=UTC), "expired"),
    ],
)
def test_wanted_expires_at_its_deadline(now, expected):
    deadline = datetime(2030, 1, 10, 0, 0, tzinfo=UTC)

    assert wanted_state(deadline=deadline, now=now) == expected
```

Los valores esperados están escritos a mano (P5). Un borde por fila: justo antes, justo en el plazo y justo después.

```python
# ❌ Un caso por prueba de ruta, casi iguales
def test_returns_200_open_one_minute_before_deadline(client): ...
def test_returns_200_expired_at_deadline(client): ...
def test_returns_200_expired_one_minute_after_deadline(client): ...
```
