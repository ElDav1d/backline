# La foto del contrato

Qué es, qué lleva y cómo se construye desde ella. La regla del repositorio es que sin prototipo no hay código de interfaz.

## Qué es

Es lo que queda en el repositorio de cada cosa diseñada: un componente UI o una pantalla. Se construye desde la ficha, los tokens y los nodos de la herramienta de diseño que la ficha registra. Las capturas no son la fuente: sirven para comparar el resultado.

| Pieza | Qué es |
|---|---|
| Los tokens | Un solo fichero para todo el producto, con las dos capas y los dos temas. De él salen las propiedades de CSS |
| La ficha | Un fichero por componente UI o por pantalla: para qué sirve, su anatomía, sus variantes y estados, a qué token va cada propiedad, cómo se usa con teclado y con lector de pantalla, sus textos, sus requisitos propios, lo que no hace y el registro de sus nodos en la herramienta de diseño |
| Las capturas | Una imagen por estado, en cada tema |
| Los pictogramas | En SVG |

## Las reglas

- **Una foto está aprobada cuando su PR está fusionada.** Hasta entonces, el ticket de interfaz que depende de ella está bloqueado.
- **Un agente no cambia la foto.** Su carpeta está protegida. Si la foto tiene un error o le falta un estado, déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
- **El fichero de tokens no se edita a mano.** Solo cambia en una PR de foto.
- **No se inventa lo que la foto no dice.** Si la ficha no cubre un caso, se pregunta en el ticket.
- **Nada se mide sobre una captura.** Ni un valor ni el layout se sacan de una imagen.

## Quien implementa lee también la herramienta de diseño

Decidido por David el 8 de diciembre de 2026.

- **La foto sigue siendo el contrato.** La herramienta se lee para sacar el layout exacto de un nodo y para comparar con él lo construido.
- **Solo se leen los nodos del registro.** La ficha lleva la lista de sus nodos, uno por variante y estado, con su identificador. Un borrador o un nodo descartado no es contrato.
- **Un nodo se recupera por su identificador,** y antes de usarlo se comprueban su variante y su estado. El nombre no lo distingue: todos los estados de un componente se llaman igual.
- **El tema no cambia los nodos.** Los valores que devuelve un nodo son los del tema activo. El valor en cada tema sale del fichero de tokens.
- **Si un nodo del registro no existe, o no es el estado que dice el registro,** no se busca otro parecido: se dice en el ticket.
- **Quien implementa solo lee.** No cambia nada en la herramienta.
- **En el fichero de diseño no queda nada descartado.** Lo que se compara en una sesión de diseño y no se elige se borra en cuanto David decide: no se archiva. Decidido por David el 11 de diciembre de 2026.

Las rutinas para verificar un nodo y para barrer un componente UI contra sus nodos están por escribir.

## Cómo se construye desde una foto

Un componente UI no se construye por adelantado: nace en la vista de la primera pantalla que lo necesita y se extrae al paquete solo con lo que esa pantalla usa. El ciclo está en `docs/agents/testing/web/ui-component-unit-tests.md`.

1. **Lee la ficha entera** antes de escribir nada.
2. **Recupera los nodos del registro por su identificador** y comprueba su variante y su estado.
3. **Escribe una historia por cada estado que construyes,** con el mismo nombre que le da la ficha. Una comprobación falla si una historia no tiene su estado en la ficha, y lista los estados de la ficha que todavía no tienen historia.
4. **Usa solo tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano. Si necesitas un valor que no tiene token, falta en la foto: dilo en el ticket.
5. **Comprueba los dos temas.** Tienen el mismo rango.
6. **En la PR, enseña la captura de cada historia junto a la de la foto.** La comparación la hace David.

## Lo que todo componente UI cumple

- **No sabe nada del dominio.** Ninguna palabra del glosario aparece en sus propiedades. Qué palabra lleva una etiqueta de estado lo decide el recorrido que la usa.
- **No conoce los datos ni el framework de la web.**
- **Cada estado se distingue por algo más que el color:** una palabra, una forma o las dos.
- **El contraste del texto es de 7:1,** el del texto grande, de 4,5:1, y el de las formas y los bordes, de 3:1.
- **La zona de toque mide 44 por 44 px como mínimo.**
- **Todo se hace con teclado,** el foco se ve siempre y nada se hace solo arrastrando.
- **Un error se dice con texto,** junto al campo y con cómo arreglarlo.
- **Un mensaje de estado lo anuncia también un lector de pantalla.**
- **Nada se mueve si no informa,** y se respeta la preferencia de reducir el movimiento.
- **Se lee con el texto al 200 % y a 320 px de ancho.**

El criterio completo está en `docs/discovery/04-direccion-visual.md`.
