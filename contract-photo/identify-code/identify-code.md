# Identificarse: escribir el código

Identificador: `identify-code`. Es una pantalla, no un componente UI.

## Para qué sirve

Sale después de «Enviar». Dice a qué correo se ha enviado y deja entrar de dos maneras: abriendo el enlace del correo, que lleva a `contract-photo/identify-link/identify-link.md`, o escribiendo o pegando aquí el código.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a «Identifícate» |
| El aviso | `Notice`. Tipo `info` en `resent` y tipo `error` en `failed`. Va antes del texto |
| El texto | Tres líneas: un párrafo `body`, el correo en `strong` y otro párrafo `body` |
| El campo del código | `TextField`, variante `code`. Es un solo campo, no seis casillas. Su caja mide lo que seis cifras y no crece con el ancho. La ayuda del componente no se enseña |
| Las acciones | Dos `Button`: «Entrar», `primary`, y después «Enviar otro», `secondary`. En móvil y en tablet van en `PageBar`, `bottom` / `two-actions` |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **En `locked` solo quedan la cabecera, la barra de arriba y un párrafo `body`.** No hay campo, ni acciones, ni barra de abajo.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | El campo, vacío |
| `filled` | Con código | Se han escrito o pegado las cifras | Las seis cifras, separadas |
| `incomplete` | Código incompleto | Se pulsa «Entrar» con menos de 6 cifras, o con ninguna | El campo en error. Lo escrito sigue ahí. No gasta intentos |
| `wrong` | Código incorrecto | Se pulsa «Entrar» y el código no es | El campo en error. El mensaje dice cuántos intentos quedan. Lo escrito sigue ahí |
| `expired` | Código caducado o sin intentos | Han pasado 10 minutos o se han gastado los 5 intentos | El campo en error. El mensaje dice cómo seguir: con «Enviar otro» |
| `waiting` | Esperando | Tras pulsar «Entrar» | El botón en `waiting`, con «Entrando…» |
| `resent` | Otro código enviado | Tras pulsar «Enviar otro» | El aviso de información. El campo se vacía |
| `failed` | No se ha podido entrar | Se pulsa «Entrar» y la conexión falla | El aviso de error. Lo escrito sigue ahí y las dos acciones vuelven a estar disponibles |
| `locked` | Bloqueado | Esa dirección lleva 10 intentos fallidos en las últimas 24 horas | Otro título y una frase. Sin campo ni acciones: no hay nada que hacer hasta mañana |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **En `failed`, el foco va al aviso de error.**
- **Si falla «Enviar otro»,** sale el mismo aviso de error, con su texto. El código escrito no se pierde.
- **Mientras se envía otro código, «Enviar otro» está en `waiting`,** con «Enviando…», y no se puede volver a pulsar: dos toques seguidos no piden dos códigos.
- **Si la espera tarda,** sale el mismo aviso que en `contract-photo/identify-email/identify-email.md`.
- **Los nodos de `incomplete`, `wrong` y `expired` usan un `TextField` de variante `text` en error,** con las cifras pintadas a mano: el componente no tiene la variante `code` en error. Al construir es el mismo campo de código, en error. Es un límite del fichero de diseño, no del diseño.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. Las dos acciones van en la barra de abajo, fija: «Entrar» y, debajo, «Enviar otro» |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. Las dos acciones van en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: las dos acciones van juntas bajo el contenido, a la izquierda, la principal primero |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo: el campo, «Entrar» y «Enviar otro». Es el mismo en los tres anchos, y en el documento están en ese orden.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.** Al pasar a `locked`, también.
- **El campo admite pegar** y el autocompletado de códigos del móvil: `autocomplete="one-time-code"` y teclado numérico.
- **Intro en el campo hace lo mismo que «Entrar».**
- **Los avisos de `resent` y de `failed` los anuncia un lector de pantalla.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Mira tu correo»; en `locked`, «Demasiados intentos» |
| Texto | «Te hemos enviado un enlace y un código a:», el correo, y «Abre el enlace o escribe aquí el código. Valen 10 minutos.» |
| Rótulo del campo | «Código de 6 cifras» |
| Error, código incompleto | «Faltan cifras: el código tiene 6.» |
| Error, código incorrecto | «Ese código no es. Míralo otra vez en el correo: te quedan 4 intentos.» El número es el que quede |
| Error, caducado o sin intentos | «Ese código ya no vale. Pide otro con «Enviar otro».» |
| Acción | «Entrar»; mientras espera, «Entrando…» |
| Acción secundaria | «Enviar otro»; mientras espera, «Enviando…» |
| Aviso tras enviar otro | «Te hemos enviado otro código. El anterior ya no vale.» |
| Aviso si falla «Entrar» | «No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.» |
| Aviso si falla «Enviar otro» | «No hemos podido enviarte otro código. Vuelve a intentarlo más tarde.» |
| Bloqueado | «Todo el mundo tiene su mal día. Prueba mañana, ¡nos vemos!» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- El correo va en negrita, para comprobarlo de un vistazo.
- El código y el enlace valen 10 minutos, y el código admite 5 intentos. Diez intentos fallidos en 24 horas bloquean la dirección.

## Lo que no hace

- No son seis casillas.
- No dice cuándo acaba el bloqueo, más allá de «mañana».
- No tiene un aviso propio para quien pide demasiados códigos: es el de «Enviar otro» cuando falla.
- No deja cambiar el correo aquí: se vuelve atrás.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Todos son del archivo de Penpot que dice `contract-photo/README.md`. `wrong` en escritorio es un tablero de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`. Los demás son de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`. Cada tablero se llama `identify-code / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e4552784d` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e4730e78a` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `incomplete` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e5db23b51` | ![](captures/incomplete.light.png) | ![](captures/incomplete.dark.png) |
| `wrong` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e2e7ea3cc` | ![](captures/wrong.light.png) | ![](captures/wrong.dark.png) |
| `expired` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e48d11e61` | ![](captures/expired.light.png) | ![](captures/expired.dark.png) |
| `waiting` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e511e082c` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `resent` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e52eaf22e` | ![](captures/resent.light.png) | ![](captures/resent.dark.png) |
| `failed` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e5f73daf0` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `locked` | Móvil, 390 px | `1a083b3a-2ed7-8051-8009-1a0e613a3a54` | ![](captures/locked.light.png) | ![](captures/locked.dark.png) |
| `wrong` | Tablet, 768 px | `1a083b3a-2ed7-8051-8009-1a0e693eb663` | ![](captures/wrong-tablet.light.png) | ![](captures/wrong-tablet.dark.png) |
| `incomplete` | Tablet, 768 px | `1a083b3a-2ed7-8051-8009-1a0e6b17151e` | ![](captures/incomplete-tablet.light.png) | ![](captures/incomplete-tablet.dark.png) |
| `failed` | Tablet, 768 px | `1a083b3a-2ed7-8051-8009-1a0e73486eb9` | ![](captures/failed-tablet.light.png) | ![](captures/failed-tablet.dark.png) |
| `locked` | Tablet, 768 px | `1a083b3a-2ed7-8051-8009-1a0e7534de5c` | ![](captures/locked-tablet.light.png) | ![](captures/locked-tablet.dark.png) |
| `wrong` | Escritorio, 1280 px | `19d0d958-8dfb-80ae-8009-18bef03f3c81` | ![](captures/wrong-desktop.light.png) | ![](captures/wrong-desktop.dark.png) |
| `incomplete` | Escritorio, 1280 px | `1a083b3a-2ed7-8051-8009-1a0e7c5aa69b` | ![](captures/incomplete-desktop.light.png) | ![](captures/incomplete-desktop.dark.png) |
| `failed` | Escritorio, 1280 px | `1a083b3a-2ed7-8051-8009-1a0e7e0cdc6e` | ![](captures/failed-desktop.light.png) | ![](captures/failed-desktop.dark.png) |
| `locked` | Escritorio, 1280 px | `1a083b3a-2ed7-8051-8009-1a0e7fb53be8` | ![](captures/locked-desktop.light.png) | ![](captures/locked-desktop.dark.png) |
| `sample-320` | Muestra, 320 px | `1a083b3a-2ed7-8051-8009-1a0e54f38756` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en `wrong`, `incomplete`, `failed` y `locked`.** Los demás estados se construyen igual en los tres.
- **«Enviar otro» en `waiting` y el aviso de cuando falla no están dibujados:** son el estado del botón y el aviso de `failed`, con su texto.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
