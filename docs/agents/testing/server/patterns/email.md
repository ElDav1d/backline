# El correo

La bandeja y sus métodos son los reales. El «se busca», la respuesta y el código de acceso de los ejemplos son ilustrativos.

El correo sale por su puerto. En las pruebas no se envía nada: sale a la bandeja de salida de prueba, que ofrece el `conftest.py` raíz. Decidido (D-plan, 61).

## Qué se comprueba

El correo que salió es lo que ve quien llama fuera de HTTP, así que una prueba de ruta puede mirarlo. Decidido (55).

La bandeja es la fixture `outbox`, un `Outbox` de `app/adapters/email.py`. La API que recibe `client` envía a ella. Cada correo es un `Email` de `app/application/ports.py`, con `to`, `subject` y `body`.

| Qué | Cómo |
|---|---|
| Que salió un correo | `outbox.sent_to("supplier@example.test")` no está vacío |
| El último que recibió alguien | `outbox.last_to("supplier@example.test")` |
| Que no salió | `outbox.sent_to("supplier@example.test") == []` |

## Comprobar que salió un correo

```python
def test_notifies_organizer_when_band_replies(client, outbox):
    wanted = WantedBuilder().owned_by("organizer@example.test").save()
    sign_in(client, outbox, "band@example.test")

    created = client.post(f"/wanted/{wanted.id}/replies", json={"piece": "combo"})

    assert created.status_code == 201
    assert len(outbox.sent_to("organizer@example.test")) == 1
```

## Leer el código para seguir el recorrido

Un recorrido que empieza por un correo se sigue leyendo de la bandeja lo que haría quien lo recibe.

Cómo se saca el código del cuerpo del correo lo fija el ticket de la identificación por correo (#29). En el ejemplo, `code_in` es ilustrativa.

```python
code = code_in(outbox.last_to("band@example.test").body)
client.post("/sign-in/confirm", json={"email": "band@example.test", "code": code})
```

Es lo que hace `sign_in`: ver [route-tests.md](route-tests.md).

## Lo que no se hace

```python
# ❌ Sustituir el envío con un doble propio
monkeypatch.setattr(mailer, "send", fake_send)
```

Solo la bandeja del `conftest.py` raíz sustituye al correo.
