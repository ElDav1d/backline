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
| El aviso | `Notice`, tipo `info`. Solo en `resent`. Va antes del texto |
| El texto | Tres líneas: un párrafo `body`, el correo en `strong` y otro párrafo `body` |
| El campo del código | `TextField`, variante `code`. Es un solo campo, no seis casillas. Su caja mide lo que seis cifras y no crece con el ancho. La ayuda del componente no se enseña |
| «Enviar otro» | `Button`, `secondary`. Va bajo el campo, a la izquierda, lejos de «Entrar»: un toque fallado no anula el código |
| La acción | `Button`, `primary`, «Entrar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | El campo, vacío |
| `filled` | Con código | Se han escrito o pegado las cifras | Las seis cifras, separadas |
| `wrong` | Código incorrecto | Se pulsa «Entrar» y el código no es | El campo en error. El mensaje dice cuántos intentos quedan. Lo escrito sigue ahí |
| `expired` | Código caducado o sin intentos | Han pasado 10 minutos o se han gastado los 5 intentos | El campo en error. El mensaje dice cómo seguir: con «Enviar otro» |
| `waiting` | Esperando | Tras pulsar «Entrar» | El botón en `waiting`, con «Entrando…» |
| `resent` | Otro código enviado | Tras pulsar «Enviar otro» | El aviso de información. El campo se vacía |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **Si la espera tarda,** sale el mismo aviso que en `contract-photo/identify-email/identify-email.md`.
- **Los nodos de `wrong` y `expired` usan un `TextField` de variante `text` en error,** con las cifras pintadas a mano: el componente no tiene la variante `code` en error. Al construir es el mismo campo de código, en error. Es un límite del fichero de diseño, no del diseño.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción principal va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción principal va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: las dos acciones van juntas bajo el contenido, a la izquierda, la principal primero |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El campo admite pegar** y el autocompletado de códigos del móvil: `autocomplete="one-time-code"` y teclado numérico.
- **Intro en el campo hace lo mismo que «Entrar».**
- **El aviso de `resent` lo anuncia un lector de pantalla.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Mira tu correo» |
| Texto | «Te hemos enviado un enlace y un código a:», el correo, y «Abre el enlace o escribe aquí el código. Valen 10 minutos.» |
| Rótulo del campo | «Código de 6 cifras» |
| Error, código incorrecto | «Ese código no es. Míralo otra vez en el correo: te quedan 4 intentos.» El número es el que quede |
| Error, caducado o sin intentos | «Ese código ya no vale. Pide otro con «Enviar otro».» |
| Acción secundaria | «Enviar otro» |
| Acción | «Entrar»; mientras espera, «Entrando…» |
| Aviso tras enviar otro | «Te hemos enviado otro código. El anterior ya no vale.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- El correo va en negrita, para comprobarlo de un vistazo.
- El código y el enlace valen 10 minutos, y el código admite 5 intentos.

## Lo que no hace

- No son seis casillas.
- No deja cambiar el correo aquí: se vuelve atrás.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `identify-code / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18bd44b440d6` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18bd8fa75ef0` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `wrong` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18bdb8513814` | ![](captures/wrong.light.png) | ![](captures/wrong.dark.png) |
| `expired` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18bde146dee7` | ![](captures/expired.light.png) | ![](captures/expired.dark.png) |
| `waiting` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18be09cd1e75` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `resent` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18be80654c6d` | ![](captures/resent.light.png) | ![](captures/resent.dark.png) |
| `wrong` | Tablet, 768 px | `19d0d958-8dfb-80ae-8009-18bebbf8085f` | ![](captures/wrong-tablet.light.png) | ![](captures/wrong-tablet.dark.png) |
| `wrong` | Escritorio, 1280 px | `19d0d958-8dfb-80ae-8009-18bef03f3c81` | ![](captures/wrong-desktop.light.png) | ![](captures/wrong-desktop.dark.png) |
| `sample-320` | Muestra, 320 px | `03a46d67-49b0-8045-8009-19942aaf4445` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
