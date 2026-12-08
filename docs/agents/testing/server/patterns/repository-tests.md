# Pruebas de repositorio

Los nombres y rutas de los ejemplos son ilustrativos: todavía no hay código del servidor. Las carpetas: pendiente del #21.

## Cuándo tiene pruebas un repositorio

**Solo si su consulta es densa.** Decidido (D-plan). Hoy son cuatro: el listado del tablón y las tres consultas de eventos.

**Las tres de eventos no las pruebas tú.** Sus resultados esperados son una especificación (`docs/agents/specs.md`). La prueba de repositorio que escribe un agente es la del tablón.

Cualquier otro repositorio lo cubren las pruebas de ruta. No hay repositorios falsos.

## Qué forma tienen (P12)

*Propuesta.* Una prueba de repositorio hace tres cosas:

| Parte | Qué hace |
|---|---|
| Preparar | Con constructores |
| Actuar | Llama a la consulta del repositorio |
| Comprobar | Compara lo que devuelve |

No mira el plan de ejecución ni el rendimiento.

## Un ejemplo

```python
def test_board_lists_only_open_wanted_in_zone(clock):
    clock.set(datetime(2030, 1, 1, tzinfo=UTC))
    a_wanted(zone="north", deadline=datetime(2030, 1, 10, tzinfo=UTC))
    a_wanted(zone="south", deadline=datetime(2030, 1, 10, tzinfo=UTC))
    a_wanted(zone="north", deadline=datetime(2029, 12, 1, tzinfo=UTC))

    listed = wanted_repository.list_board(zone="north", now=clock.now())

    assert [w.zone for w in listed] == ["north"]
```

La hora entra como parámetro (57). El `conftest.py` raíz da el reloj, y el repositorio se importa en una prueba de repositorio porque es lo que se prueba.

## Lo que no se hace

- Probar un repositorio de consulta simple.
- Mirar el plan de ejecución o el rendimiento.
- Escribir SQL en la prueba para preparar el estado (56).
