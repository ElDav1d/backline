# La prueba de ruta

Los nombres, rutas y campos de los ejemplos son ilustrativos. Las fixtures `client` y `outbox` son las reales del `conftest.py` raíz ([setup.md](setup.md)).

La prueba de ruta entra por HTTP contra PostgreSQL de verdad y comprueba lo que ve quien llama. Decidido (55).

## La sesión (66)

Decidido (66). La sesión se consigue por el flujo real, con una función de ayuda (`sign_in`, ilustrativa). Pide el acceso, lee el código en la bandeja de salida y lo comprueba.

No se falsifica la cookie ni se sustituye la dependencia de identidad.

```python
def sign_in(client, outbox, email):
    client.post("/sign-in", json={"email": email})
    code = code_in(outbox.last_to(email).body)
    client.post("/sign-in/confirm", json={"email": email, "code": code})
```

## Un caso que sale bien

```python
def test_returns_201_when_organizer_publishes_wanted(client, outbox):
    gig_sheet = GigSheetBuilder().owned_by("organizer@example.test").save()
    sign_in(client, outbox, "organizer@example.test")

    created = client.post(
        f"/gig-sheets/{gig_sheet.id}/wanted",
        json={"piece": "combo"},
    )

    assert created.status_code == 201
    assert created.json() == {
        "id": created.json()["id"],
        "piece": "combo",
        "state": "open",
    }
    assert client.get(f"/wanted/{created.json()['id']}").status_code == 200
```

La respuesta del ejemplo es pequeña, así que esta prueba la compara entera (64). El identificador lo genera el servidor y se toma de la propia respuesta.

## Un rechazo

```python
def test_returns_403_when_supplier_cancels_reconfirmed_deal(client, outbox):
    deal = DealFactory().reconfirmed().with_supplier("supplier@example.test").save()
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{deal.id}/cancel")

    assert cancelled.status_code == 403
    assert cancelled.json()["code"] == "deal_reconfirmed"
    assert client.get(f"/deals/{deal.id}").json()["state"] == "reconfirmed"
```

## El error (60)

Cada error lleva un código estable. La prueba comprueba el estado HTTP y ese código, nunca el mensaje. Decidido (60).

El cuerpo es el código, `{"code": "deal_reconfirmed"}`, y a veces un campo opcional del mismo esquema, como `attempts_left` en `wrong_code`. Un fallo de validación es un 422 con `{"code": "validation_failed"}`. Decidido (77).

```python
# ❌ El mensaje cambia cuando se reescribe el texto
assert cancelled.json()["message"] == "The deal is already reconfirmed"
```

## Quien escribe, lee después (65)

Decidido (65). Una prueba que llama a una ruta de escritura (`post`, `put`, `patch` o `delete`) hace después una lectura por HTTP o mira el correo que salió. Una prueba que solo mira el estado pasa sin que nada funcione.

- **Si la escritura sale bien,** la lectura enseña que el cambio se guardó.
- **Si se rechaza,** la lectura enseña que nada cambió.
- **Una lectura no necesita más:** su cuerpo ya es el efecto.

Lo vigila la CI: una escritura es una llamada a una operación del contrato guardado con uno de esos métodos, y la lectura o la bandeja van después de la última. Si el único efecto de tu operación no se lee por HTTP ni sale por correo, déjalo comentado en el ticket con `agent-stuck`.

## Lo que no se hace

- Mirar una tabla (55).
- Importar un repositorio o el controlador de la base de datos (61).
- Sustituir la dependencia de identidad (66).
