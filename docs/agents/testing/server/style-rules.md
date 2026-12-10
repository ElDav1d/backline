# Reglas de estilo

Las ocho están decididas (preguntas 62 a 65 del plan).

Los nombres y rutas de los ejemplos son ilustrativos. Las fixtures `client`, `clock` y `outbox` son las reales del `conftest.py` raíz ([patterns/setup.md](patterns/setup.md)).

## La tabla

| # | Regla | Por qué |
|---|---|---|
| P1 | **Funciones sueltas, sin clases.** Sin `class Test…`. Un fichero por operación | Es la regla «sin `describe()`» de la web llevada a pytest |
| P2 | **El nombre dice lo que ve quien llama y cuándo.** Lleva el estado HTTP si el estado es lo que se prueba (`test_returns_403_when_…`), y el efecto si lo que se prueba es el efecto (`test_notifies_organizer_when_…`). Una unitaria del dominio dice la regla | El fallo se lee sin abrir la prueba |
| P3 | **Tres partes: preparar, actuar y comprobar,** separadas por una línea en blanco | Se ve qué es cada cosa |
| P4 | **Un comportamiento por prueba** | Un fallo señala una sola causa |
| P5 | **Valores esperados a mano.** No se importa una constante del dominio para comparar | Si la constante cambia por error, la prueba lo ve |
| P6 | **Comentarios solo para el porqué, y concisos** | El qué ya lo dice el código |
| P7 | **`assert` a secas.** Una respuesta pequeña se compara entera al menos en una prueba de su fichero; en una grande, los campos por su nombre | Un fallo enseña la diferencia |
| P8 | **Quien escribe, lee después.** Una prueba que llama a una ruta de escritura hace después una lectura por HTTP o mira el correo que salió | Una prueba que solo mira el estado pasa sin que nada funcione |

## Qué es una respuesta pequeña (64)

- **Es pequeña** si su esquema, en el contrato guardado, no tiene listas y suma como mucho 8 campos, contando los anidados. El 8 está a prueba: se revisa al terminar el primer recorrido.
- **Solo cuentan las respuestas que salen bien.** De un error se comprueban el estado y el código.
- **Un cuerpo esperado escrito a mano no pasa de 8 valores.**
- **El fichero de pruebas se llama como la operación en el contrato, y va en la carpeta de su etiqueta:** `cancel_deal`, etiquetada `deal`, es `routes/deal/test_cancel_deal.py`.
- **Lo vigila la CI.** Falla si una operación no tiene fichero, si a una pequeña le falta la prueba que compara el cuerpo entero o si un cuerpo esperado pasa de 8 valores.

## Un ejemplo completo

```python
def test_returns_403_when_supplier_cancels_reconfirmed_deal(client, outbox):
    deal = DealFactory().reconfirmed().with_supplier("supplier@example.test").save()
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{deal.id}/cancel")

    assert cancelled.status_code == 403
    assert cancelled.json()["code"] == "deal_reconfirmed"
    assert client.get(f"/deals/{deal.id}").json()["state"] == "reconfirmed"
```

Qué cumple:

- P1, P2: función suelta, y el nombre dice 403 y la condición.
- P3: preparar (dos líneas), actuar (una), comprobar (tres).
- P4: un comportamiento, el rechazo.
- P5, P7: valores a mano, `assert` a secas.
- P8: además del estado, el código y una lectura posterior.

## La lista rápida para copiar

```
[ ] Función suelta, sin clase
[ ] Nombre: lo que ve quien llama y cuándo (test_returns_<estado>_when_… o test_<efecto>_when_…)
[ ] Preparar / actuar / comprobar, con línea en blanco
[ ] Un solo comportamiento
[ ] Valores esperados escritos a mano
[ ] Sin comentarios que digan qué hace el código; los del porqué, concisos
[ ] assert a secas; si la respuesta es pequeña, una prueba del fichero la compara entera
[ ] Si la prueba escribe, después lee por HTTP o mira el correo
```
