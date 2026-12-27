# La foto del contrato

Qué es, qué lleva y cómo se construye desde ella. La regla «sin prototipo no hay código de interfaz» está suspendida, como excepción, desde el 23 de diciembre de 2026 (pregunta 254 del plan): lo que la foto no dice todavía se construye provisional, como dice su sección.

## Qué es

Es lo que queda en el repositorio de cada cosa diseñada: un componente UI o una pantalla. Se construye desde la ficha, los tokens y los nodos de la herramienta de diseño que la ficha registra. Las capturas no son la fuente: sirven para comparar el resultado.

| Pieza | Qué es |
|---|---|
| Los tokens | Un solo fichero para todo el producto, con las dos capas y los dos temas. De él salen las propiedades de CSS |
| La ficha | Un fichero por componente UI o por pantalla: para qué sirve, su anatomía, sus variantes y estados, a qué token va cada propiedad, cómo se usa con teclado y con lector de pantalla, sus textos, sus requisitos propios, lo que no hace y el registro de sus nodos en la herramienta de diseño |
| Las capturas | Una imagen por estado, de día. Se sacan al implementar la vista, o cuando el componente llega a `packages/ui` |
| Los pictogramas | En SVG |

## Las reglas

- **Una foto está aprobada cuando su PR está fusionada.** Hasta entonces, lo que se construye de esa interfaz es provisional.
- **Un agente no cambia la foto.** Su carpeta está protegida. Si la foto tiene un error, déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`. Si le falta algo, sigue «Lo que la foto no dice todavía».
- **El fichero de tokens no se edita a mano.** Solo cambia en una PR de foto.
- **Lo que la foto dice no se cambia ni se contradice.** Lo que no dice se construye provisional y se apunta, como dice «Lo que la foto no dice todavía».
- **Las capturas avisan y el prototipo confirma.** Una diferencia que se ve en una captura se comprueba en el nodo de la herramienta de diseño, por su identificador del registro, antes de pedir o hacer un arreglo: el nodo da el valor exacto, sea un hueco, un token, un pictograma o un texto. Nada se arregla con lo que se supone de una imagen.
- **Un texto que la ficha describe y no cita falta en la ficha.** Su literal está en el nodo. Quien no puede leer la herramienta de diseño, como un agente en la nube, no lo toma de una captura: escribe uno provisional y lo apunta, como dice «Lo que la foto no dice todavía». La sesión de primer plano lo lee después del nodo y lo escribe en la ficha.
- **Nada se mide sobre una captura.** Ni un valor ni el layout se sacan de una imagen.
- **El producto se llama «noroadie».** Los dibujos de la herramienta de diseño y las capturas todavía dicen «bookliner», el nombre anterior: no es una diferencia que arreglar, y no se copia.

## Lo que la foto no dice todavía

Decidido por David el 23 de diciembre de 2026, en la pregunta 254 del plan, como excepción. Si se queda lo decide el jueves 31, tras la demo.

Un ticket de producto se entrega en tres pasos: la API con lo ya decidido, los datos pintados en la web con sus pruebas, y el acabado cuando el diseño está listo. Los dos primeros no esperan al diseño.

- **Que falte la foto, un estado o un texto no para el ticket.** No es motivo de `agent-stuck`.
- **Lo que la foto sí dice se construye como la foto.** Lo provisional es solo lo que falta.
- **Una pantalla sin foto se pinta con lo que ya hay:** los componentes UI de `packages/ui` y del `ui/` de su recorrido, los tokens semánticos y la columna de «Los tres anchos». No se crea un componente UI nuevo ni un token.
- **Un texto que falta se escribe provisional,** con las palabras del glosario y el tono de los textos ya citados en las fichas del mismo recorrido, y sin jerga técnica: nada de «servidor» ni de «API».
- **Una decisión de producto que falta no se toma:** esa parte se deja sin construir y se dice. Provisional es cómo se ve y cómo se dice algo, no qué hace el producto.
- **Todo lo provisional se apunta en dos sitios:** en la PR, bajo el título «Provisional», y en un comentario del ticket de diseño que lo va a resolver, o del propio ticket si no lo hay. Una línea por cosa: dónde está y qué se ha puesto.
- **Las pruebas comprueban el comportamiento y los datos.** La que nombra un texto provisional cambia con él en el acabado, y eso no es cambiar una prueba para que pase.
- **La PR va con `Part of #<número>`** mientras falte el acabado. Los criterios que dependen de la foto se quedan sin marcar.
- **Un ticket al que solo le falta el acabado no bloquea a los que dependen de él.**
- **El acabado sustituye lo provisional por lo que diga la foto** y repite lo que el diseño haya cambiado, también en la API.

## Quien implementa lee también la herramienta de diseño

Decidido por David el 8 de diciembre de 2026.

- **La foto sigue siendo el contrato.** La herramienta se lee para sacar el layout exacto de un nodo y para comparar con él lo construido.
- **Solo se leen los nodos del registro.** La ficha lleva la lista de sus nodos, uno por variante y estado, con su identificador. Un borrador o un nodo descartado no es contrato.
- **Un nodo se recupera por su identificador,** y antes de usarlo se comprueban su variante y su estado. El nombre no lo distingue: todos los estados de un componente se llaman igual.
- **El tema no cambia los nodos.** Los valores que devuelve un nodo son los del tema activo. El valor en cada tema sale del fichero de tokens.
- **Si un nodo del registro no existe, o no es el estado que dice el registro,** no se busca otro parecido: se dice en el ticket.
- **Quien implementa solo lee.** No cambia nada en la herramienta.
- **En el fichero de diseño no queda nada descartado.** Lo que se compara en una sesión de diseño y no se elige se borra en cuanto David decide: no se archiva. Decidido por David el 11 de diciembre de 2026.
- **Una pantalla se diseña y se construye en tres anchos:** móvil, tablet y escritorio. «Móvil primero» es el orden de trabajo, no un límite. La ficha de cada pantalla dice qué cambia en cada ancho y registra un nodo por ancho. Qué anchos son lo fija la foto de la primera pantalla. Decidido por David el 14 de diciembre de 2026.
- **Cada ticket de diseño dibuja en su propia página del fichero.** Los tokens y los componentes son del fichero y se comparten entre páginas. Un nodo del registro se recupera igual por su identificador aunque esté en otra página. Lo ya aprobado no se cambia de página. Decidido por David el 14 de diciembre de 2026.

Las rutinas para verificar un nodo y para barrer un componente UI contra sus nodos están por escribir.

## Cómo se trabaja una sesión de diseño

Decidido por David el 19 de diciembre de 2026, a partir de las métricas de la sesión de diseño 6 (#57). En esas métricas, casi todo el coste era volver a leer una conversación cada vez más larga: la sesión principal leía unos 280 k en cada respuesta.

**Antes de empezar**

- **Una sesión por ticket de diseño.** No se juntan tickets ni se alarga una sesión durante días.
- **Si el ticket pide decisiones de David, primero va una sesión corta solo para decidir, sin la herramienta de diseño.** Lo decidido se escribe en el ticket, y el dibujo empieza en otra sesión.
- **La sesión arranca con un traspaso que remite** al ticket, a las fichas y a la página de la herramienta de diseño por su ruta o su enlace, sin copiarlos.

**Durante**

- **Se dibuja copiando una pantalla ya aprobada siempre que la haya.** Lo nuevo se construye en piezas pequeñas, no un formulario entero de una vez: esas llamadas agotaban el tiempo.
- **Copiar un tablero de una página a otra no se puede por código.** Penpot responde «Cannot modify a page that is not currently active» al clonarlo, y lo mismo al moverlo. Dentro de una misma página sí se clona. Para copiar de una página aprobada a la nueva no hace falta David: en el #418 se copiaron 22 tableros de cinco páginas enviando Cmd+C con las herramientas del navegador y lanzando el pegado como un evento `paste` con lo que quedó en el portapapeles. Lo pegado puede caer dentro de otro tablero, así que se busca ahí antes de repetir.
- **La sesión principal no toca la herramienta de diseño,** salvo para encuadrar la captura de revisión. Dibuja un subagente Haiku, con el código exacto y, en cada paso, cómo saber si ya se aplicó. Las fichas y las decisiones las escribe un subagente Sonnet.
- **Nada ajeno al diseño dentro de la sesión.** Un conflicto de una PR, renumerar preguntas o un hook que falla van a otra sesión o a un subagente.
- **Si la conversación pasa de unos 150 k, se hace un traspaso y se sigue en una sesión nueva.** Se ve con `/context`.

**Al terminar**

- **No se sacan capturas.** La sesión termina con la lámina aprobada y la ficha con su registro de nodos (pregunta 208 del plan).
- **Las métricas van al ticket,** medidas con `session-metrics.py`, siempre con las mismas dos cifras: lo que lee la sesión principal en cada respuesta y el coste por tablero.

**Dos de estas reglas eran nuevas y se probaron en el #273.** El resultado, medido el 19 de diciembre de 2026, está en su ticket.

- **Las capturas por script se quedaron hasta la pregunta 208,** que las sacó de las sesiones de diseño. Bajaron de 0,25 M a menos de 0,1 M por captura: las 12 del #273 salieron con una llamada a la herramienta de diseño y otra al navegador. El script sigue sirviendo para las capturas que se sacan al implementar.
- **El umbral de 150 k se mantiene, y la prueba sigue abierta.** Decidido por David el 21 de diciembre de 2026, en la pregunta 224 del plan, con la tabla de las cuatro sesiones en el #274. La sesión principal leyó de media 120 k por respuesta en el #273, 127 k en el #271, 163 k en el #272 y 211 k en el #274, con máximos de 245 k y 340 k. Las dos últimas pasaron de 150 k y ninguna hizo traspaso, así que no hay medida de antes y después.
- **De momento, todas las sesiones de diseño prueban el umbral.** Decidido por David el 21 de diciembre de 2026. En cada una, al llegar a 150 k se hace el traspaso, se mide lo que se lee en cada respuesta antes y después, y se comprueba que no se pierde ninguna decisión. La sesión mira `/context` al terminar cada lámina: el #274 cruzó los 150 k en la respuesta 29 y nadie lo vio hasta medir al final. Las cifras van al ticket de la sesión, como siempre.
- **Cuándo termina la prueba queda abierto.** Fecha tope: la primera sesión que haga el traspaso y lo mida. Con esa medición David decide si se queda en 150 k, se sube o se quita.
- **El número queda abierto** hasta esa medición. Si 150 k deja muy poco margen sobre el suelo de unos 80 a 110 k que ya lleva cada sesión, se sube. Lo decide David con los datos del traspaso.
- **Las métricas van al ticket de cada sesión.**

## Las capturas

Decidido por David el 20 de diciembre de 2026, en la pregunta 208 del plan.

- **Solo sirven para revisar la PR** sin saltar entre GitHub y la herramienta de diseño. No son la fuente ni protegen de nada: quien implementa lee los nodos del registro.
- **Se sacan solo cuando va a hacer falta la comparación,** no en la sesión de diseño: al implementar una vista, que tiene sus historias, o cuando un componente UI llega a `packages/ui` y recibe las suyas. Un componente del `ui/` de un recorrido no tiene historias, así que no tiene capturas.
- **Solo de día:** es el tema que compara la CI.
- **Las saca una sesión local de David,** con el script en lote, en una PR que solo toca la carpeta de diseño. Ese ticket bloquea al de interfaz que construye la vista o lleva el componente al paquete, que es el de la segunda pantalla que lo usa (pregunta 146). Quien escribe el ticket de interfaz abre también el de las capturas, si la ficha no las tiene ya.
- **Las que ya hay se quedan,** también las de noche: borrarlas no ahorra nada.
- **Es de momento.** Cuando el producto arranque en local con su base de datos de desarrollo, las capturas de la PR saldrán del producto en modo de desarrollo, y las vistas dejarán de tener historias. Está en el #298.

## Los tres anchos

Decidido por David entre el 14 y el 15 de diciembre de 2026, en las preguntas 138 a 140 del plan.

- **«Móvil primero» es una forma de trabajar, no un límite.** Se diseña y se construye empezando por el móvil. No significa que el producto solo salga en móvil.
- **En el MVP, el producto se defiende en tres anchos:** móvil, tablet y escritorio.
- **Los componentes UI no cambian por ahora:** ocupan el ancho de la columna donde se ponen. Si un ancho pide algo que un componente no tiene, sale en la sesión que lo encuentre.
- **Una sola columna en los tres anchos.** Aceptado «de momento» en la pregunta 139, el mismo día.
- **En móvil y en tablet la columna ocupa todo el ancho,** con el margen de página, y la barra de abajo se queda fija. En tablet la columna no tiene tope: confirmado por David en la pregunta 140.
- **El escritorio empieza en 1024 px.** Desde ahí la columna mide 576 px fijos, que son 36 rem, y va centrada. Los dos valores son de Fable, aceptados en la pregunta 140.
- **En escritorio no hay barra de abajo.** El botón va debajo del formulario, alineado a la izquierda, y mide lo que su texto más su relleno.
- **Los anchos de muestra son 390, 768 y 1280 px,** «de momento».
- **En escritorio, las dos acciones de una barra van juntas bajo el formulario,** a la izquierda y la principal primero. Decidido el 15 de diciembre, sobre la lámina 4 del #33.
- **Ninguna pantalla cambia de estructura en escritorio.** La hoja lleva «Decir qué nos vale» al final de la lista, y a su lado «Añadir una pieza». Aprobado el 15 de diciembre, con las láminas del #33.
- **Es una heurística para avanzar, no una regla.** Lo dijo David el 17 de diciembre, en la pregunta 167: se hacen las excepciones que mejoran la experiencia y salen baratas. La primera: en escritorio, si la pantalla es larga y la acción depende de un aviso de arriba, la acción va junto a ese aviso.

## Cómo se construye desde una foto

Un componente UI no se construye por adelantado: nace en la vista de la primera pantalla que lo necesita y se extrae al `ui/` de su recorrido solo con lo que esa pantalla usa. Llega a `packages/ui` cuando lo usa una segunda pantalla. El ciclo está en `docs/agents/testing/web/ui-component-unit-tests.md`.

1. **Lee la ficha entera** antes de escribir nada.
2. **Recupera los nodos del registro por su identificador** y comprueba su variante y su estado.
3. **Escribe una historia por cada estado que construyes,** con el mismo nombre que le da la ficha. Una comprobación falla si una historia no tiene su estado en la ficha, y lista los estados de la ficha que todavía no tienen historia. Antes de abrir la PR, compara cada historia con la captura de su estado, si la tiene, y di en la PR lo que no coincida.
4. **Usa solo tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano. Si necesitas un valor que no tiene token, falta en la foto: dilo en el ticket.
5. **Comprueba los dos temas.** Tienen el mismo rango.
6. **Las capturas de cada historia junto a las de la foto las saca la CI.** Deja en la PR un comentario con una tabla, una fila por estado y ancho, con la foto y la historia en columnas, en el tema claro: se ven en la propia PR, sin descargar nada. Las imágenes viven en la rama `story-captures`, que la CI escribe con `contents: write` solo en una PR de una rama de este repositorio, y se borran al cerrarse la PR. La PR no tiene que adjuntarlas: un agente no puede. La comparación la hace David.

## Una historia por estado

Vale para los componentes UI que están en `packages/ui`: la historia se escribe al llegar al paquete, no antes.

- **El fichero se llama como el identificador de la ficha:** `Button.stories.tsx` para la ficha que dice `` Identificador: `Button`. `` Va junto al componente.
- **Cada historia se exporta con el nombre que la ficha da a su estado,** en «Estados»: `PrimaryRest`, `PressedFocus`. Cuenta el nombre exportado, no el que se enseña.
- **La historia termina en el estado que nombra.** Si su prueba de interacción deja el foco puesto y el estado no es de foco, lo quita al acabar.
- **No se escribe una historia por tema.** Cada historia se prueba de día y de noche, y en Storybook el tema se cambia en la barra.
- **La prueba de interacción va en `play`,** y localiza por rol y nombre accesible, como cualquier prueba.
- **La historia comprueba contra su token cada color que la ficha da a su variante y a su estado:** el del borde, el del fondo, el del rótulo o el texto, el del anillo de foco y el del pictograma, los que la pieza tenga. Lo dice la tabla «A qué token va cada propiedad» de la ficha, y donde dice «Ninguno» se comprueba que no hay fondo. Decidido por David el 22 de diciembre de 2026: el aspecto de un estado no se da por comprobado mirando una tabla de capturas. Es la excepción a «no se comprueba el color» de la prueba de una página y de la unitaria, que se queda como está.
- **Se compara con el token, nunca con un valor escrito a mano,** con `assertColors` de `src/storybook/token-color.ts`: el valor calculado de la propiedad contra el del token en el tema activo, así que vale de día y de noche. Solo colores: tamaños, huecos, radios y letra quedan fuera.
- **Un estado que ninguna interacción real puede poner** (hoy, el pulsado, que los eventos sintéticos no activan en `:active`) no se simula: su historia no comprueba esos colores.

```tsx
const meta = {
  component: Example,
  args: { label: 'Guardar', onPress: fn() },
} satisfies Meta<typeof Example>

export default meta

type Story = StoryObj<typeof meta>

export const Rest: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.click(button)

    await expect(args.onPress).toHaveBeenCalledOnce()
    button.blur()
  },
}
```

`pnpm check:ui` falla en cuatro casos:

| Qué falla | Qué mira |
|---|---|
| Una historia sin su estado en una ficha | Los nombres. Los estados que aún no tienen historia los lista, sin fallar. Solo la lista, con `pnpm --filter ui check:states` |
| La accesibilidad de una historia, en cualquiera de los dos temas | Las reglas de axe, con el contraste del texto a 7:1 |
| Un elemento interactivo de menos de 44 por 44 px | Su tamaño en el navegador |
| Un color que no es el de su token en la ficha | El valor calculado en el navegador, en cada historia que lo comprueba |

**Lo que no mide ninguna comprobación** se revisa a mano: el contraste de 3:1 de las formas y los bordes, el texto al 200 % y el ancho de 320 px.

Para ver las historias, `pnpm --filter ui storybook`. Las pruebas de historias corren en Chromium, que `pnpm check:ui` descarga la primera vez.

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
