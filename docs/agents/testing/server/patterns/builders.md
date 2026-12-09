# Constructores y factorías

Los nombres y rutas de los ejemplos son ilustrativos: todavía no hay código del servidor.

El estado de una prueba se prepara con constructores y factorías. Decidido (56).

## Datos claramente falsos (73)

Decidido (73). La CI comprueba los dos primeros.

| Dato | Regla |
|---|---|
| Correo | Termina en `@example.test` |
| Nombre de persona, banda o sala | El papel del glosario y una letra: `Band A`, `Venue B`, `Supplier C` |
| Teléfono | Cualquier número con la longitud que acepta la API |

Las ciudades, las piezas y las fechas no son datos personales: una prueba puede decir «Bilbao» o `amp_head`.

## Cuándo se escribe uno

**Un constructor se escribe la primera vez que una prueba lo necesita, no antes.** Decidido (56).

## Qué forma tiene

| Pieza | Qué hace |
|---|---|
| Constructor | Monta un objeto del dominio con valores por defecto. La prueba solo dice lo que le importa |
| Factoría | Da nombre a un caso que se repite, como «un trato ya reconfirmado» |

*Propuesta (P15).* El constructor es una función con valores por defecto que la prueba sobrescribe. La alternativa es una clase con métodos `with_…()` encadenados: hace lo mismo con más código.

## Cómo se guarda

Se guarda por el puerto del repositorio. Solo el módulo de constructores importa los repositorios. Una prueba nunca escribe SQL.

El motivo: si un día hay un ORM, cambian los repositorios y ninguna prueba se entera.

## Un constructor

```python
def a_wanted(**overrides) -> Wanted:
    values = {"piece": "combo", "deadline": datetime(2030, 1, 10, tzinfo=UTC)} | overrides
    if "gig_sheet_id" not in values:
        values["gig_sheet_id"] = a_gig_sheet().id
    wanted = Wanted(**values)
    wanted_repository.save(wanted)
    return wanted
```

## Una factoría

```python
def a_reconfirmed_deal(**overrides) -> Deal:
    return a_deal(reconfirmed_at=datetime(2030, 1, 5, tzinfo=UTC), **overrides)
```

## Cómo se usa

```python
def test_returns_200_when_band_lists_open_wanted(client, outbox):
    a_wanted(piece="amp_head")
    sign_in(client, outbox, "band@example.test")

    listed = client.get("/board")

    assert [w["piece"] for w in listed.json()] == ["amp_head"]
```

La prueba solo dice la pieza, que es lo que le importa.

```python
# ❌ SQL en la prueba
db.execute("insert into wanted (piece) values ('amp_head')")
```
