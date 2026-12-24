# La página del trato, al marcar el resultado

Identificador: `deal-outcome`. Es una pantalla, no un componente UI.

**Es la misma pantalla que `contract-photo/deal/deal.md`, en otra etapa.** Aquella cubre la página hasta el día del concierto. Esta, desde el día siguiente: la página deja de enseñar las horas y pide el resultado. Decidido en la pregunta 192 del plan.

## Para qué sirve

Cada parte dice, una vez, si la otra cumplió o falló. Se marca en la propia página del trato, sin pantalla de confirmar: como no se puede cambiar después, son dos opciones y un botón, y no un toque. Elegir y luego enviar evita el toque por error. Pregunta 192.

Quien alquila marca si el cartel cumplió; quien organiza, si quien alquila cumplió. Cada parte tiene lo suyo y no ve lo que marca la otra.

Si falla, se recogen los motivos desde el principio, aunque el MVP no calcule reputación. Decidido por David el 18 de diciembre, en la pregunta 193.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top`. Quien organiza lleva `back`, con el nombre de la sala; quien alquila, `no-back` |
| El aviso | `Notice`. Va lo primero. El de la última actualización y el de sin conexión son los de `contract-photo/deal/deal.md`. En `supplier-failed`, en su sitio va el de tipo `error`: nunca hay dos |
| La etiqueta | `StatusLabel`: «Reconfirmado», en `solved`, o «Sin reconfirmar», en `none`. No hay palabra de estado nueva |
| Lo que fue el concierto | Un párrafo `body` con el día, la sala y el trato. Quien organiza lo lleva con la primera frase en `strong` |
| La pregunta | Un título de sección: «¿Cumplió el cartel con lo acordado?» o «¿Cumplió Juan con lo acordado?» |
| Qué es cumplir | Un párrafo `body`, distinto para cada parte |
| Las opciones | Un grupo de dos `Option` de tipo `radio`: `contract-photo/option/option.md` |
| Los motivos | Solo si se elige «No, falló». Un texto en `strong`, un grupo de `Option` de tipo `checkbox` y un `TextField` de tipo `textarea` |
| La promesa | Un párrafo `body`: la otra parte no lo ve, ni nadie de fuera, y no se puede cambiar |
| «Todo lo acordado» | Un desplegable: `contract-photo/disclosure/disclosure.md` |
| La barra de abajo | `PageBar`, `bottom` / `one-action`, con «Marcar el resultado» |

- **Desaparecen las horas, «Para el día» y «Cancelar el trato»:** ya no hay nada que hacer con ellos.
- **Una vez marcado,** el bloque de la pregunta y la barra de abajo se van, y en su lugar queda una frase en `strong` que dice qué se marcó y cuándo. Quien escribió un texto lo ve debajo, entrecomillado, en un párrafo `body`. Sin barra y sin acciones, en ningún ancho.
- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **Hay 12 px entre «qué es cumplir», las opciones y la promesa, y entre «¿Qué falló?…» y sus casillas.** Leído del nodo.
- **El contenido lleva `space.page.inline` a cada lado.**
- **El mensaje de error de un grupo de opciones lleva debajo el mismo hueco que encima,** `space.field.message`, para que no se pegue a lo siguiente. Decidido por David el 19 de diciembre, en la pregunta 198.

## Estados de la pantalla

La columna «Quién» dice quién lo ve.

| Identificador | Quién | Estado | Cuándo | Cómo se ve |
|---|---|---|---|---|
| `supplier-to-mark` | Alquila | Por marcar | El día después del concierto | La pregunta sobre el cartel, con las dos opciones sin elegir. «Marcar el resultado» en la barra |
| `supplier-selected` | Alquila | Elegido | Marcó «Sí, cumplió» | Una opción marcada, lista para enviar |
| `supplier-error` | Alquila | Sin elegir | Envía sin elegir | Las dos opciones en error y, debajo, «Elige una de las dos.» |
| `supplier-waiting` | Alquila | Guardando | Tras pulsar el botón | El botón espera y dice «Guardando…» |
| `supplier-failed` | Alquila | No se ha podido guardar | Falla al guardar | El aviso de error arriba. Lo elegido sigue marcado y se puede reintentar |
| `supplier-marked` | Alquila | Marcado, cumplió | Ya marcó | Una frase en `strong`: «Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.» Sin barra ni acciones |
| `supplier-reasons` | Alquila | Falló, con motivos | Marcó «No, falló» | Debajo aparecen los motivos, casillas, uno o varios, y un texto opcional |
| `supplier-reasons-error` | Alquila | Falló, sin motivo marcado | Envía sin marcar ninguno | Las casillas en error y, debajo, «Marca al menos un motivo.». El texto no basta |
| `supplier-unconfirmed-to-mark` | Alquila | Por marcar, sin reconfirmar | El día después del concierto, si no reconfirmó una hora cambiada (preguntas 186 y 197) | Como `supplier-to-mark`, con la etiqueta «Sin reconfirmar» en calma. Lo demás, igual |
| `supplier-marked-failed` | Alquila | Marcado, falló | Ya marcó | La frase con los motivos marcados y, si escribió algo, su texto entrecomillado. Sin barra ni acciones |
| `organizer-to-mark` | Organiza | Por marcar | El día después del concierto | La pregunta sobre quien alquila. Elegido, sin elegir, guardando y fallo: como en quien alquila, sin dibujar |
| `organizer-reasons` | Organiza | Falló, con motivos | Marcó «No, falló» | Lo mismo, con la lista de lo que puede fallar a quien alquila |
| `organizer-marked` | Organiza | Marcado, cumplió | Ya marcó | «Marcaste que Juan cumplió, el domingo 20 de diciembre. Así da gusto.» Sin barra ni acciones |
| `organizer-marked-failed` | Organiza | Marcado, falló | Ya marcó | La frase con los motivos marcados y, si escribió algo, su texto entrecomillado. Sin barra ni acciones |
| `supplier-to-mark-tablet` | Alquila | Por marcar | | El de móvil, en tablet |
| `supplier-to-mark-desktop` | Alquila | Por marcar | | El de móvil, en escritorio |
| `supplier-unconfirmed-to-mark-tablet` | Alquila | Por marcar, sin reconfirmar | | El de móvil, en tablet |
| `supplier-unconfirmed-to-mark-desktop` | Alquila | Por marcar, sin reconfirmar | | El de móvil, en escritorio |
| `supplier-marked-tablet` | Alquila | Marcado, cumplió | | El de móvil, en tablet |
| `supplier-marked-desktop` | Alquila | Marcado, cumplió | | El de móvil, en escritorio |
| `organizer-marked-tablet` | Organiza | Marcado, cumplió | | El de móvil, en tablet |
| `organizer-marked-desktop` | Organiza | Marcado, cumplió | | El de móvil, en escritorio |
| `supplier-marked-failed-tablet` | Alquila | Marcado, falló | | El de móvil, en tablet |
| `supplier-marked-failed-desktop` | Alquila | Marcado, falló | | El de móvil, en escritorio |
| `organizer-marked-failed-tablet` | Organiza | Marcado, falló | | El de móvil, en tablet |
| `organizer-marked-failed-desktop` | Organiza | Marcado, falló | | El de móvil, en escritorio |

- **Si la página no carga, es el estado `failed` u `organizer-failed` de `contract-photo/deal/deal.md`:** es la misma página y se carga igual. No se dibuja otra vez.
- **Sin conexión, con algo guardado, es el estado `offline` de `contract-photo/deal/deal.md`.** No tiene tableros propios.
- **La promesa es de la pregunta 192:** la otra parte no lo ve, ni nadie de fuera. David aprobó esa frase el 18 de diciembre. Los motivos siguen la misma promesa (pregunta 193).
- **Los motivos** de cada parte, de la pregunta 193:

| Quien marca | Motivos |
|---|---|
| Alquila, sobre el cartel | «No me pagaron lo acordado», «Me devolvieron la pieza dañada», «No estaban a la hora acordada», «Otro motivo» |
| Organiza, sobre quien alquila | «No trajo la pieza», «Llegó tarde», «La pieza no era como la describió», «La pieza no funcionaba bien», «Otro motivo» |

- **Al menos un motivo es obligatorio.** El texto, «Si quieres, cuenta qué pasó», es opcional: la lista cerrada es una hipótesis y el texto libre dice qué motivos faltan.
- **No se pregunta por qué falló al cancelar,** «de momento»: queda como decisión abierta (pregunta 193).
- **Las cancelaciones y los tratos cancelados no pasan por aquí.**
- **Un trato que sigue «Sin reconfirmar» se marca como uno reconfirmado** (pregunta 205). Las dos partes, con la misma pregunta, los mismos motivos y la misma frase del resultado. Vale la última hora que puso quien organiza, la de «Todo lo acordado». Solo cambia la etiqueta: dice «Sin reconfirmar», en calma, porque pasado el concierto ya no hay nada que hacer con la reconfirmación. Solo se dibuja `supplier-unconfirmed-to-mark`; los demás estados, de las dos partes, son los del trato reconfirmado con esa etiqueta.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. «Marcar el resultado» va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción, en la barra fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera de producto y la columna de `size.column`, 576 px, centrada. No hay barra: «Marcar el resultado» va al final de la columna, a la izquierda |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Los tres anchos están dibujados en seis estados:** `supplier-to-mark`, `supplier-unconfirmed-to-mark`, `supplier-marked`, `organizer-marked`, `supplier-marked-failed` y `organizer-marked-failed`. Los demás se construyen igual.
- **En móvil y en tablet no lleva la cabecera con la marca.** En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y la pregunta, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El grupo de opciones es un `fieldset` con su `legend`,** como dice `contract-photo/option/option.md`. Los motivos, otro, con su texto.
- **El error de un grupo se dice con texto,** debajo de las opciones.
- **El aviso de `supplier-failed` recibe el foco,** como el de los fallos de `contract-photo/wanted/wanted.md`.
- **La frase del resultado ya marcado** es texto de la página, sin botón.

## Textos

| Qué | Texto |
|---|---|
| El concierto, alquila | «El concierto fue el sábado 19 de diciembre, en La sala. El trato: llevar tu pantalla de bajo y cobrar 40 € en mano.» |
| El concierto, organiza | «El concierto fue el sábado 19 de diciembre.» y «El trato: Juan traía su pantalla de bajo y cobraba 40 € en mano, 20 € de La primera banda y 20 € de La segunda banda.» |
| La pregunta | «¿Cumplió el cartel con lo acordado?» o «¿Cumplió Juan con lo acordado?» |
| Qué es cumplir, alquila | «Te pagaron los 40 € en mano y recogiste tu pantalla de bajo tal como estaba.» |
| Qué es cumplir, organiza | «Trajo su pantalla de bajo a su hora y tal como dijo.» |
| Opciones | «Sí, cumplió» y «No, falló» |
| Promesa | «Se guarda con el trato. Ana no lo ve, ni nadie de fuera. No se puede cambiar después.» (quien organiza, «Juan no lo ve…») |
| Motivos | «¿Qué falló? Marca todo lo que pasó.» y «Si quieres, cuenta qué pasó» |
| Errores | «Elige una de las dos.» y «Marca al menos un motivo.» |
| Acción | «Marcar el resultado»; mientras espera, «Guardando…» |
| Aviso si no se guarda | «No se ha podido guardar el resultado. Vuelve a intentarlo.» |
| Marcado, cumplió | «Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.» y «Marcaste que Juan cumplió, el domingo 20 de diciembre. Así da gusto.» «Gente seria.» y «Así da gusto.» salen solo después de marcar que cumplió |
| Marcado, falló | «Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado, no estaban a la hora acordada y algo más.» y «Marcaste que Juan falló, el domingo 20 de diciembre: no trajo la pieza y llegó tarde.» |
| Los motivos en la frase, sobre el cartel | «no te pagaron lo acordado», «te devolvieron la pieza dañada» y «no estaban a la hora acordada» |
| Los motivos en la frase, sobre quien alquila | «no trajo la pieza», «llegó tarde», «la pieza no era como la describió» y «la pieza no funcionaba bien» |
| El texto de quien marcó | «Escribiste: «Me dieron 30 € en vez de 40.»», en un párrafo `body` bajo la frase |

- **Los motivos se unen en la frase** con comas y, antes del último, «y». Están construidos en `texts.deal.outcome`, en la web.
- **«Otro motivo» junto a otros** acaba la frase en «…y algo más.». Si es el único, la frase termina en la fecha.
- **El texto libre solo lo ve quien lo escribió** (pregunta 256). Sin texto, no hay párrafo. La otra parte no lo ve, ni nadie de fuera.
- **Los nombres de personas, bandas y salas, los precios y las fechas de las capturas son de muestra.**

## Requisitos propios

- Se marca una sola vez y no se cambia después.
- La otra parte no ve lo marcado, ni los motivos, ni nadie de fuera (preguntas 192 y 193).

## Lo que no hace

- No lleva pantalla de confirmar (pregunta 192).
- No tiene palabra de estado nueva: la etiqueta sigue en «Reconfirmado» o en «Sin reconfirmar» (pregunta 205).
- No dibuja lo de quien organiza en elegido, sin elegir, guardando y fallo: son los de quien alquila con su texto.
- No explica en la página que el trato no se reconfirmó: la etiqueta basta (pregunta 205).
- No dibuja el día después de un trato cancelado: no pasa por aquí.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, lámina «10 · Marcar el resultado», del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `outcome / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los de los motivos son la fila 4 de la lámina. Los de `supplier-unconfirmed-to-mark` están en la página «Sesión 9 · #272 · el trato que sigue sin reconfirmar», `7e2dd792-bb9e-8068-8009-204557706de4`, lámina «1 · El resultado de un trato que sigue sin reconfirmar».

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `supplier-to-mark` | Móvil, 390 px | `outcome / supplier-to-mark` | `bc8d00ff-0fd3-8012-8009-1d7ab30b0bc3` | ![](captures/supplier-to-mark.light.png) | ![](captures/supplier-to-mark.dark.png) |
| `supplier-selected` | Móvil, 390 px | `outcome / supplier-selected` | `bc8d00ff-0fd3-8012-8009-1d7c12a496dc` | ![](captures/supplier-selected.light.png) | ![](captures/supplier-selected.dark.png) |
| `supplier-error` | Móvil, 390 px | `outcome / supplier-error` | `bc8d00ff-0fd3-8012-8009-1d7c8283fc43` | ![](captures/supplier-error.light.png) | ![](captures/supplier-error.dark.png) |
| `supplier-waiting` | Móvil, 390 px | `outcome / supplier-waiting` | `bc8d00ff-0fd3-8012-8009-1d7d63efa1c6` | ![](captures/supplier-waiting.light.png) | ![](captures/supplier-waiting.dark.png) |
| `supplier-failed` | Móvil, 390 px | `outcome / supplier-failed` | `bc8d00ff-0fd3-8012-8009-1d7df34b7d73` | ![](captures/supplier-failed.light.png) | ![](captures/supplier-failed.dark.png) |
| `supplier-reasons` | Móvil, 390 px | `outcome / supplier-reasons` | `bc8d00ff-0fd3-8012-8009-1d8731fef705` | ![](captures/supplier-reasons.light.png) | ![](captures/supplier-reasons.dark.png) |
| `supplier-reasons-error` | Móvil, 390 px | `outcome / supplier-reasons-error` | `bc8d00ff-0fd3-8012-8009-1d87d37cc3c7` | ![](captures/supplier-reasons-error.light.png) | ![](captures/supplier-reasons-error.dark.png) |
| `organizer-to-mark` | Móvil, 390 px | `outcome / organizer-to-mark` | `bc8d00ff-0fd3-8012-8009-1d7f16e65a7a` | ![](captures/organizer-to-mark.light.png) | ![](captures/organizer-to-mark.dark.png) |
| `organizer-reasons` | Móvil, 390 px | `outcome / organizer-reasons` | `bc8d00ff-0fd3-8012-8009-1d89755e375d` | ![](captures/organizer-reasons.light.png) | ![](captures/organizer-reasons.dark.png) |
| `supplier-to-mark-tablet` | Tablet, 768 px | `outcome / supplier-to-mark / tablet` | `bc8d00ff-0fd3-8012-8009-1d81034c22dc` | ![](captures/supplier-to-mark-tablet.light.png) | ![](captures/supplier-to-mark-tablet.dark.png) |
| `supplier-to-mark-desktop` | Escritorio, 1280 px | `outcome / supplier-to-mark / desktop` | `bc8d00ff-0fd3-8012-8009-1d814c64ec12` | ![](captures/supplier-to-mark-desktop.light.png) | ![](captures/supplier-to-mark-desktop.dark.png) |
| `supplier-unconfirmed-to-mark` | Móvil, 390 px | `outcome / supplier-unconfirmed-to-mark` | `7e2dd792-bb9e-8068-8009-204b2db17187` | ![](captures/supplier-unconfirmed-to-mark.light.png) | ![](captures/supplier-unconfirmed-to-mark.dark.png) |
| `supplier-unconfirmed-to-mark-tablet` | Tablet, 768 px | `outcome / supplier-unconfirmed-to-mark / tablet` | `7e2dd792-bb9e-8068-8009-204b2db171ac` | ![](captures/supplier-unconfirmed-to-mark-tablet.light.png) | ![](captures/supplier-unconfirmed-to-mark-tablet.dark.png) |
| `supplier-unconfirmed-to-mark-desktop` | Escritorio, 1280 px | `outcome / supplier-unconfirmed-to-mark / desktop` | `7e2dd792-bb9e-8068-8009-204b2db171d1` | ![](captures/supplier-unconfirmed-to-mark-desktop.light.png) | ![](captures/supplier-unconfirmed-to-mark-desktop.dark.png) |

- **El desplegable de los tableros es un tablero suelto,** «Disclosure / closed (propuesta)», no una copia del componente. Se construye con `contract-photo/disclosure/disclosure.md`.
- **La etiqueta es una copia desligada de `StatusLabel`:** el componente no deja cambiar el color ni el pictograma en una copia.
- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **El texto al 200 % no está dibujado:** se comprueba al construir.

Los del resultado ya marcado son de otra página, «Sesión 14 · #384 · los textos del trato», `eceb016d-9f7f-8037-8009-2437dfa9bce4`. Sustituyen a los nodos que tenían los estados que ya existían, y añaden `organizer-marked-failed`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `supplier-marked` | Móvil, 390 px | `outcome / supplier-marked / v2` | `8603e8a8-9aba-808f-8009-252272e23647` | ![](captures/supplier-marked.light.png) | ![](captures/supplier-marked.dark.png) |
| `supplier-marked-tablet` | Tablet, 768 px | `outcome / supplier-marked / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a9bc9c6ba` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `supplier-marked-desktop` | Escritorio, 1280 px | `outcome / supplier-marked / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a9bec8abd` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-marked` | Móvil, 390 px | `outcome / organizer-marked / v2` | `8603e8a8-9aba-808f-8009-252272e271bf` | ![](captures/organizer-marked.light.png) | ![](captures/organizer-marked.dark.png) |
| `organizer-marked-tablet` | Tablet, 768 px | `outcome / organizer-marked / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a9f2d9c87` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-marked-desktop` | Escritorio, 1280 px | `outcome / organizer-marked / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a9f54f2eb` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `supplier-marked-failed` | Móvil, 390 px | `outcome / supplier-marked-failed / v2` | `8603e8a8-9aba-808f-8009-252272e271db` | ![](captures/supplier-marked-failed.light.png) | ![](captures/supplier-marked-failed.dark.png) |
| `supplier-marked-failed-tablet` | Tablet, 768 px | `outcome / supplier-marked-failed / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a9c0b33cd` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `supplier-marked-failed-desktop` | Escritorio, 1280 px | `outcome / supplier-marked-failed / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a9c290591` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-marked-failed` | Móvil, 390 px | `outcome / organizer-marked-failed` | `8603e8a8-9aba-808f-8009-2525bcb95c69` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-marked-failed-tablet` | Tablet, 768 px | `outcome / organizer-marked-failed / tablet` | `8603e8a8-9aba-808f-8009-252a9f74c542` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-marked-failed-desktop` | Escritorio, 1280 px | `outcome / organizer-marked-failed / desktop` | `8603e8a8-9aba-808f-8009-252a9f955bbc` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Las capturas de móvil de `supplier-marked`, `organizer-marked` y `supplier-marked-failed` son anteriores a este cambio.** Mandan el nodo y los textos de esta ficha.
