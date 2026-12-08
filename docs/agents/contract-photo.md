# La foto del contrato

Qué es, qué lleva y cómo se construye desde ella. La regla del repositorio es que sin prototipo no hay código de interfaz.

## Qué es

Es lo que queda en el repositorio de cada cosa diseñada: un componente UI o una pantalla. Se construye desde la ficha y los tokens. Las capturas no son la fuente: sirven para comparar el resultado.

| Pieza | Qué es |
|---|---|
| Los tokens | Un solo fichero para todo el producto, con las dos capas y los dos temas. De él salen las propiedades de CSS |
| La ficha | Un fichero por componente UI o por pantalla: para qué sirve, su anatomía, sus variantes y estados, a qué token va cada propiedad, cómo se usa con teclado y con lector de pantalla, sus textos y lo que no hace |
| Las capturas | Una imagen por estado, en cada tema |
| Los pictogramas | En SVG |

## Las reglas

- **Una foto está aprobada cuando su PR está fusionada.** Hasta entonces, el ticket de interfaz que depende de ella está bloqueado.
- **Un agente no cambia la foto.** Su carpeta está protegida. Si la foto tiene un error o le falta un estado, déjalo comentado en el ticket y ponle la etiqueta `ready-for-human`.
- **El fichero de tokens no se edita a mano.** Solo cambia en una PR de foto.
- **No se inventa lo que la foto no dice.** Si la ficha no cubre un caso, se pregunta en el ticket.
- **Nada se mide sobre una captura.** Ni un valor ni el layout se sacan de una imagen.

## Lo que está sin decidir

Si quien implementa lee también la herramienta de diseño. Hay dos formas:

| Forma | De dónde sale el layout | Qué lleva la ficha de más |
|---|---|---|
| Solo la foto | De la ficha, que lo describe con palabras y tokens | El layout y qué pasa cuando el contenido no cabe |
| La foto y la herramienta | Del nodo de la herramienta, leído por su identificador | El registro de nodos, uno por estado y tema. Solo esos nodos son contrato |

- **La apuesta es la segunda,** si la herramienta deja leer los valores de un nodo y aguanta las lecturas de un componente UI entero.
- **Se decide en la primera sesión de diseño,** antes de fusionar la primera foto.
- **No frena a nadie.** Todo ticket de interfaz espera a una foto fusionada, y la primera sale de esa sesión.

## Cómo se construye desde una foto

Un componente UI no se construye por adelantado: nace en la vista de la primera pantalla que lo necesita y se extrae al paquete solo con lo que esa pantalla usa. El ciclo está en `docs/agents/testing/web/ui-component-unit-tests.md`.

1. **Lee la ficha entera** antes de escribir nada.
2. **Escribe una historia por cada estado que construyes,** con el mismo nombre que le da la ficha. Una comprobación falla si una historia no tiene su estado en la ficha.
3. **Usa solo tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano. Si necesitas un valor que no tiene token, falta en la foto: dilo en el ticket.
4. **Comprueba los dos temas.** Tienen el mismo rango.
5. **En la PR, enseña la captura de cada historia junto a la de la foto.** La comparación la hace David.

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
