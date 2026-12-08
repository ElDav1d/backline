# La foto del contrato

Qué es, qué lleva y cómo se construye desde ella. La regla del repositorio es que sin prototipo no hay código de interfaz.

## Qué es

Es lo que queda en el repositorio de cada cosa diseñada: una base del sistema de diseño o una pantalla. Es lo único que lee un agente. Nunca se lee la herramienta de diseño, aunque se tenga acceso a ella.

| Pieza | Qué es |
|---|---|
| Los tokens | Un solo fichero para todo el producto, con las dos capas y los dos temas. De él salen las propiedades de CSS |
| La ficha | Un fichero por base o por pantalla: para qué sirve, su anatomía, sus variantes y estados, a qué token va cada propiedad, cómo se usa con teclado y con lector de pantalla, sus textos y lo que no hace |
| Las capturas | Una imagen por estado, en cada tema |
| Los pictogramas | En SVG |

## Las reglas

- **Una foto está aprobada cuando su PR está fusionada.** Hasta entonces, el ticket de interfaz que depende de ella está bloqueado.
- **Un agente no cambia la foto.** Su carpeta está protegida. Si la foto tiene un error o le falta un estado, déjalo comentado en el ticket y ponle la etiqueta `ready-for-human`.
- **El fichero de tokens no se edita a mano.** Solo cambia en una PR de foto.
- **No se inventa lo que la foto no dice.** Si la ficha no cubre un caso, se pregunta en el ticket.

## Cómo se construye desde una foto

1. **Lee la ficha entera** antes de escribir nada.
2. **Escribe una historia por cada estado de la ficha,** con el mismo nombre que le da la ficha. Una comprobación compara las dos listas y falla si falta una.
3. **Usa solo tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano. Si necesitas un valor que no tiene token, falta en la foto: dilo en el ticket.
4. **Comprueba los dos temas.** Tienen el mismo rango.
5. **En la PR, enseña la captura de cada historia junto a la de la foto.** La comparación la hace David.

## Lo que toda base cumple

- **No sabe nada del dominio.** Ninguna palabra del glosario aparece en sus propiedades. Qué palabra lleva una etiqueta de estado lo decide el recorrido que la usa.
- **No conoce los datos ni el framework de la web.**
- **Cada estado se distingue por algo más que el color:** una palabra, una forma o las dos.
- **El contraste del texto es de 7:1,** y el de las formas y los bordes, de 3:1.
- **La zona de toque mide 44 por 44 px como mínimo.**
- **Todo se hace con teclado,** el foco se ve siempre y nada se hace solo arrastrando.
- **Nada se mueve si no informa,** y se respeta la preferencia de reducir el movimiento.
- **Se lee con el texto al 200 % y a 320 px de ancho.**

El criterio completo está en `docs/discovery/04-direccion-visual.md`.
