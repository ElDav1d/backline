# Identificarse: pedir el correo

Identificador: `identify-email`. Es una pantalla, no un componente UI.

## Para qué sirve

Sale cuando alguien va a guardar algo que exige saber quién es, como la hoja que acaba de escribir. Una pantalla, una pregunta: aquí solo se pide el correo. Es la primera de las tres pantallas de identificarse.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a lo que se estaba haciendo: «Añadir un concierto» |
| El aviso | `Notice`. Solo en `waiting-slow`, de tipo `info`, y en `send-failed`, de tipo `error`. Va antes del texto |
| El texto | Un párrafo en el estilo `body` |
| El campo | `TextField`, variante `text` |
| La línea y su enlace | «La línea junto al botón y el enlace», en `contract-photo/data-policy/data-policy.md`. Lo último del contenido, justo antes de la acción |
| La acción | `Button`, `primary`, «Enviar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | El campo enseña un ejemplo |
| `filled` | Con correo | Se ha escrito algo | Lo escrito, en tinta. No se comprueba mientras se escribe |
| `error` | Error | Se pulsa «Enviar» y el correo no tiene forma de correo | El campo en error, con su mensaje. Lo escrito sigue ahí |
| `waiting` | Esperando | Tras pulsar «Enviar» | El botón en `waiting`, con «Enviando…» |
| `waiting-slow` | Esperando, y tarda | Pasan unos segundos sin respuesta | Además, el aviso de información |
| `send-failed` | No se ha podido enviar | El envío falla | El aviso de error. El correo escrito no se pierde y «Enviar» vuelve a estar disponible |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **El aviso de `waiting-slow` lo anuncia un lector de pantalla** sin mover el foco.
- **Cuántos segundos son «unos segundos»** no está decidido: se pregunta en el ticket.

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
- **El campo es de tipo correo,** con el teclado de correo del móvil y con autocompletado de correo.
- **Intro en el campo hace lo mismo que «Enviar».**

## Textos

| Qué | Texto |
|---|---|
| Título | «Identifícate» |
| Texto | «Escribe tu correo y te enviamos un enlace y un código para entrar. No necesitas contraseña.» |
| Rótulo del campo | «Tu correo» |
| Ejemplo del campo | «Por ejemplo, ana@correo.es» |
| Error del campo | «A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.» |
| Línea junto al botón | «David Vivó, responsable de bookliner, guarda tu correo para que puedas entrar. Puedes pedir verlo, corregirlo o borrarlo.» |
| Enlace a la política | «Qué hacemos con tus datos» |
| Acción | «Enviar»; mientras espera, «Enviando…» |
| Aviso si tarda | «Está tardando más de lo normal. Puede llevar un minuto: no tienes que hacer nada.» |
| Aviso si falla | «No hemos podido enviarte el correo. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Una pantalla, una pregunta: solo el correo.
- No se pide contraseña ni se ofrece crear una.
- La pantalla no dice si el correo ya existía.

## Lo que no hace

- No ofrece entrar con otra cuenta ni con una red social.
- No pide el nombre: eso es de otra pantalla.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `identify-email / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los tres de `filled` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18a83bf4d3fa` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26dda0ed4b00` | Sin captura | Sin captura |
| `filled` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26dda0ed4ae1` | Sin captura | Sin captura |
| `filled` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26dda0ed4ac4` | Sin captura | Sin captura |
| `error` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18a8df01267d` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `waiting` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18a907178129` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `waiting-slow` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18a9b2adc50d` | ![](captures/waiting-slow.light.png) | ![](captures/waiting-slow.dark.png) |
| `send-failed` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18ab390cc535` | ![](captures/send-failed.light.png) | ![](captures/send-failed.dark.png) |
| `send-failed` | Tablet, 768 px | `19d0d958-8dfb-80ae-8009-18b83d971539` | ![](captures/send-failed-tablet.light.png) | ![](captures/send-failed-tablet.dark.png) |
| `send-failed` | Escritorio, 1280 px | `19d0d958-8dfb-80ae-8009-18b8d6fba8fb` | ![](captures/send-failed-desktop.light.png) | ![](captures/send-failed-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Las capturas son anteriores al nombre «Añadir un concierto»:** su vuelta dice «Crear la hoja». Los nodos llevan el nombre nuevo.
- **Los tres anchos están dibujados en dos estados,** `filled` y `send-failed`. Los demás estados se construyen igual en los tres.
- **El dibujo de los demás estados es anterior a la línea,** que se coloca igual. Sus capturas tampoco la llevan.
- **Los ficheros `filled` de `captures/` son del nodo anterior,** `19d0d958-8dfb-80ae-8009-18a8b7f13aee`, sin la línea.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
