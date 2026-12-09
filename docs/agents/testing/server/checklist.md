# La lista de antes de escribir una prueba del servidor

Repásala antes de escribir, y otra vez antes de dar la prueba por buena. Entre paréntesis, la regla de origen. Las marcadas con P son propuestas.

## La preparación

- [ ] Parto de un criterio del ticket y escribo la prueba antes que el código, en rojo (D-plan)
- [ ] Entro por la ruta HTTP, contra PostgreSQL de verdad (D-plan)
- [ ] El estado lo preparo con constructores y factorías, y solo escribo el constructor que esta prueba necesita (56)
- [ ] La sesión la consigo con `sign_in`, por el flujo real (66)
- [ ] Si fijo o adelanto la hora, uso el reloj de prueba (57)
- [ ] Si me falta algo en el `conftest.py` raíz, lo comento en el ticket con `ready-for-human` (61)

## La prueba

- [ ] Función suelta, sin clase, en el fichero de su operación (62)
- [ ] El nombre dice lo que ve quien llama y cuándo: el estado HTTP o el efecto (63)
- [ ] Preparar, actuar y comprobar, separados por una línea en blanco (63)
- [ ] Un comportamiento (63)
- [ ] Valores esperados a mano (63)
- [ ] Comentarios solo para el porqué, y concisos (63)
- [ ] `assert` a secas. Si la respuesta es pequeña, una prueba de su fichero compara el cuerpo entero (64)
- [ ] Si la prueba escribe, después lee por HTTP o mira el correo (65)
- [ ] Un error: estado HTTP y código, nunca el mensaje (60)
- [ ] Solo miro lo que ve quien llama: respuesta, lectura por HTTP, correo (55)
- [ ] Correos `@example.test`, y nombres con el papel y una letra, como `Band A` (73)
- [ ] Si dos pruebas de ruta serían iguales salvo en los valores, es una tabla unitaria del dominio (67)

## Lo que no se hace

- [ ] No miro una tabla ni escribo SQL (55, 56)
- [ ] No uso `freeze_time` ni `now()` (57)
- [ ] No uso `async def` (58)
- [ ] No envuelvo la prueba en una transacción (59)
- [ ] No uso `dependency_overrides`, `monkeypatch` ni `unittest.mock`, ni creo otro `conftest.py` (61)
- [ ] No importo un repositorio ni el controlador de la base de datos en una prueba de ruta (61)
- [ ] No hago una prueba para mi migración ni edito el contrato a mano (70)
- [ ] No desactivo una prueba ni la cambio para que pase
