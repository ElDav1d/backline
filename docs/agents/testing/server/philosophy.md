# Filosofía

Probar de fuera adentro es comprobar lo que ve quien llama a la API, no cómo está hecha por dentro. Quien «usa» el servidor no es una persona: es un cliente HTTP.

```
Lo que envía quien llama → Lo que responde y lo que sale → La comprobación
```

## La regla de oro: la perspectiva de quien llama (55)

Una prueba de ruta comprueba solo la respuesta, una lectura posterior por HTTP y el correo que salió. Nunca mira una tabla.

No importa:

- Qué caso de uso se ejecutó ni qué repositorio se llamó.
- Qué filas hay en una tabla.
- Cuántas consultas se hicieron.

Importa:

- La respuesta: estado y código de error o cuerpo.
- Una lectura posterior por HTTP que muestra el cambio.
- El correo que salió, y a quién.

**Lo que no sale por HTTP** se comprueba con la consulta del producto que lo lee, por ejemplo las consultas de eventos. **Lo que no debe guardarse** lo vigila una especificación, no una prueba del agente. Decidido (55).

```python
# ❌ Mira una tabla
def test_returns_201_when_organizer_publishes_wanted(client):
    client.post("/wanted", json=body)
    assert db.query("select count(*) from wanted") == 1

# ✅ Lee por HTTP lo que ve quien llama
def test_returns_201_when_organizer_publishes_wanted(client):
    created = client.post("/wanted", json=body)
    assert created.status_code == 201
    assert client.get(f"/wanted/{created.json()['id']}").json()["state"] == "open"
```

Los nombres y rutas de los ejemplos son ilustrativos. La fixture `client` es la real del `conftest.py` raíz ([patterns/setup.md](patterns/setup.md)).

## No se prueba lo que no es nuestro

No se prueban PostgreSQL, FastAPI ni las librerías. Se prueban nuestras decisiones. Decidido (D-plan).

| Qué | Se simula |
|---|---|
| El correo | Sí: bandeja de salida de prueba |
| El reloj | Sí: reloj de prueba |
| PostgreSQL | No. Una base de verdad |
| Nuestros módulos (casos de uso, dominio, repositorios) | No. Se usan de verdad |
| La identidad | No. Se entra por el flujo real (66) |

No hay repositorios falsos. Solo el correo y el reloj tienen versión de prueba.

## El ciclo

```
1. ROJO:      la prueba de ruta, escrita antes que el código. Falla.
2. VERDE:     lo mínimo para que pase.
3. REORDENAR: llevar lo que se pueda al dominio.
              La prueba de ruta no se rompe nunca en este paso.
```

La prueba sale de un criterio del ticket. Funciona porque mira el comportamiento y no la estructura.

## Las especificaciones

La matriz de permisos y lo demás que vigilan las especificaciones ejecutables (`docs/agents/specs.md`) no se duplica: no se repite en una prueba propia lo que ya cubre una fila. Las tablas protegidas no las escribe el agente.

## Resumen

| Pregunta | Respuesta |
|---|---|
| ¿Por dónde entra la prueba? | Por la ruta HTTP |
| ¿Contra qué? | PostgreSQL de verdad |
| ¿Qué se mira? | Respuesta, lectura por HTTP, correo |
| ¿Qué se simula? | Correo y reloj |
| ¿Cuándo se escribe? | Antes del código, en rojo |
