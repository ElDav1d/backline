# Constructores y factorías

Los nombres de los ejemplos son ilustrativos. Los constructores y las factorías van en `apps/api/tests/builders.py`, que crea la primera prueba que necesite uno.

El estado de una prueba se prepara con constructores y factorías. Decidido (56).

## Datos claramente falsos (73)

Decidido (73). La CI comprueba los dos primeros en las pruebas y en los constructores. Un nombre es el valor de un campo `name` o de los métodos `with_name` y `with_band`. Como las piezas también tienen `name`, la guarda deja pasar en `name` y `with_name` las del glosario por su nombre en el código, como `amp_head`. En `with_band`, no.

| Dato | Regla |
|---|---|
| Correo | Termina en `@example.test` |
| Nombre de persona, banda o sala | El papel del glosario y una letra: `Band A`, `Venue B`, `Supplier C` |
| Teléfono | Cualquier número con la longitud que acepta la API |

Las ciudades, las piezas y las fechas no son datos personales: una prueba puede decir «Bilbao» o `amp_head`.

## Cuándo se escribe uno

**Un constructor se escribe la primera vez que una prueba lo necesita, no antes.** Y un método, la primera vez que una prueba necesita cambiar ese dato. Decidido (56).

## Qué forma tiene (74)

Decidido (74).

| Pieza | Qué hace |
|---|---|
| Constructor | Una clase por tipo de dato, con valores por defecto. Sus métodos dicen en lenguaje del dominio lo que la prueba cambia, y devuelven el propio constructor |
| Factoría | Una clase que da nombre a los casos que se repiten, como «un trato ya reconfirmado». Devuelve el constructor ya preparado |

| La cadena termina en | Qué hace |
|---|---|
| `.build()` | Devuelve el objeto del dominio, sin guardarlo |
| `.save()` | Lo guarda por el puerto del repositorio y lo devuelve |

Solo el módulo de constructores importa los repositorios. Una prueba nunca escribe SQL. El motivo: si un día hay un ORM, cambian los repositorios y ninguna prueba se entera.

## Un constructor

```python
class WantedBuilder:
    def __init__(self) -> None:
        self._piece = "combo"
        self._organizer = "organizer@example.test"

    def with_piece(self, piece: str) -> "WantedBuilder":
        self._piece = piece
        return self

    def owned_by(self, organizer: str) -> "WantedBuilder":
        self._organizer = organizer
        return self

    def build(self) -> Wanted:
        return Wanted(piece=self._piece, organizer=self._organizer)

    def save(self) -> Wanted:
        wanted = self.build()
        wanted_repository.save(wanted)
        return wanted
```

## Una factoría

```python
class DealFactory:
    def reconfirmed(self) -> DealBuilder:
        return DealBuilder().with_reconfirmation(datetime(2030, 1, 5, tzinfo=UTC))
```

## Cómo se usa

```python
def test_returns_200_when_band_lists_open_wanted(client, outbox):
    WantedBuilder().with_piece("amp_head").save()
    sign_in(client, outbox, "band@example.test")

    listed = client.get("/board")

    assert [w["piece"] for w in listed.json()] == ["amp_head"]
```

La prueba solo dice la pieza, que es lo que le importa.

```python
# ❌ SQL en la prueba
db.execute("insert into wanted (piece) values ('amp_head')")
```
