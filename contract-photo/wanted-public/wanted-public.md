# La página pública del «se busca»

Identificador: `wanted-public`. Es una pantalla, no un componente UI.

## Para qué sirve

La lee cualquiera que tenga el enlace, sin identificarse. Quien la abre se pregunta primero «¿tengo yo eso?» y después «¿dónde?»: por eso la pieza es lo más grande.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| El aviso | `Notice`, tipo `info`. Solo en los tres estados cerrados, donde es lo único que hay |
| La pieza | El rótulo «SE BUSCA» en `strong` y, debajo, la pieza en `display`. Juntos son el título de la página |
| Dónde y cuándo | La ciudad en `city` y, debajo, el día y la sala en `strong` |
| Las especificaciones | `Datum` de tipo `plain` |
| Hasta cuándo | `Datum` de tipo `plain` |
| Qué hacer | Un párrafo `body` |
| La acción | `Button`, `primary`, «Responder». Lleva a `contract-photo/reply/reply.md` |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `open` | Abierto | Admite respuestas | Todo lo de arriba, menos el aviso |
| `closed-deal` | Cerrado, hay trato | Se cerró un trato | La cabecera y el aviso, con el visto en círculo |
| `closed-expired` | Cerrado, se acabó el plazo | Pasó la fecha límite | La cabecera y el aviso, con el reloj |
| `closed-withdrawn` | Cerrado por quien organiza | Se cerró sin elegir a nadie | La cabecera y el aviso, con la raya |

- **Cerrada no enseña la pieza, las especificaciones, el día, la sala ni la ciudad.** Solo dice qué pasó. Decidido en la pregunta 151 del plan.
- **El visto en círculo de `closed-deal` es provisional:** puede dar a entender que el trato es de quien lo lee. Pregunta 153 del plan.
- **El pictograma del aviso cambia con el caso.** Es la única pantalla donde un aviso de tipo `info` no lleva el visto. Sus nodos son copias desligadas de `Notice`.
- **Una palabra que no cabe en una línea se parte,** como dice la ficha del texto, y aquí con guion: `hyphens: auto`, con la página en su idioma. A 320 px, «Amplificador» ya no cabe en `font.size.display`.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: la acción va bajo el contenido, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El `h1` es «Se busca» y la pieza, juntos.** «SE BUSCA» se escribe «Se busca» y se pone en mayúsculas con CSS: así no se deletrea.
- **En los estados cerrados, el `h1` es la frase del aviso.**

## Textos

| Qué | Texto |
|---|---|
| Rótulo | «Se busca», en mayúsculas |
| Día y sala | «Sábado 19 de diciembre, en» y la sala |
| Rótulos de los datos | «Especificaciones» y «Se puede responder hasta» |
| Qué hacer | «Si tienes una y puedes llevarla a la sala, di cuál es y cuánto pides. No hace falta darse de alta.» |
| Acción | «Responder» |
| Hay trato | «Ya hay trato. Este «se busca» está cerrado.» |
| Se acabó el plazo | «Se acabó el plazo para responder.» |
| Lo cerró quien organiza | «Ya no se busca esta pieza.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Nunca enseña nombres de personas, teléfonos ni correos.
- Una cifra y su unidad no se separan al partir la línea.

## Lo que no hace

- No enseña el plan B ni cuántas respuestas hay.
- No lleva precio.
- No lleva el enlace a la política de datos, porque no pide datos: lo lleva el formulario de responder, `contract-photo/reply/reply.md`.
- No dice qué pasa con un enlace que no existe: no está dibujado, y se pregunta en el ticket.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `wanted-public / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `open` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19df258144c2` | ![](captures/open.light.png) | ![](captures/open.dark.png) |
| `closed-deal` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19ebe45dcdc8` | ![](captures/closed-deal.light.png) | ![](captures/closed-deal.dark.png) |
| `closed-expired` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19ec0c69d6d2` | ![](captures/closed-expired.light.png) | ![](captures/closed-expired.dark.png) |
| `closed-withdrawn` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19ec356c722f` | ![](captures/closed-withdrawn.light.png) | ![](captures/closed-withdrawn.dark.png) |
| `open` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19df4508bf12` | ![](captures/open-tablet.light.png) | ![](captures/open-tablet.dark.png) |
| `open` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19df50849368` | ![](captures/open-desktop.light.png) | ![](captures/open-desktop.dark.png) |
| `sample-320` | Muestra, 320 px | `1a083b3a-2ed7-8051-8009-1a02a6f72c12` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
