# La prueba de ruta

Los nombres, rutas y campos de los ejemplos son ilustrativos: todavía no hay código del servidor.

La prueba de ruta entra por HTTP contra PostgreSQL de verdad y comprueba lo que ve quien llama. Decidido (55).

## La sesión (P9)

*Propuesta.* La sesión se consigue por el flujo real, con una función de ayuda (`sign_in`, ilustrativa). Pide el acceso, lee el código en la bandeja de salida y lo comprueba.

No se falsifica la cookie ni se sustituye la dependencia de identidad.

```python
def sign_in(client, outbox, email):
    client.post("/sign-in", json={"email": email})
    code = outbox.last_to(email).code
    client.post("/sign-in/confirm", json={"email": email, "code": code})
```

## Un caso que sale bien

```python
def test_returns_201_when_organizer_publishes_wanted(client, outbox):
    gig_sheet = a_gig_sheet(organizer="organizer@example.test")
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
    deal = a_reconfirmed_deal(supplier="supplier@example.test")
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{deal.id}/cancel")

    assert cancelled.status_code == 403
    assert cancelled.json()["code"] == "deal_reconfirmed"
    assert client.get(f"/deals/{deal.id}").json()["state"] == "reconfirmed"
```

## El error (60)

Cada error lleva un código estable. La prueba comprueba el estado HTTP y ese código, nunca el mensaje. Decidido (60).

La forma exacta del cuerpo del error está sin decidir (fecha tope: antes del #29). El campo `code` de los ejemplos es ilustrativo.

```python
# ❌ El mensaje cambia cuando se reescribe el texto
assert cancelled.json()["message"] == "The deal is already reconfirmed"
```

## El efecto (P8)

*Propuesta.* Toda prueba de ruta comprueba el efecto, no solo el código de estado: el cuerpo, o una lectura posterior. Una prueba que solo mira el estado pasa sin que nada funcione.

Un rechazo también tiene efecto: la lectura posterior enseña que nada cambió.

## Lo que no se hace

- Mirar una tabla (55).
- Importar un repositorio o el controlador de la base de datos (61).
- Sustituir la dependencia de identidad (P9).
