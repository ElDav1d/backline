# La respuesta, vista por quien organiza

Identificador: `reply-detail`. Es una pantalla, no un componente UI.

## Para qué sirve

Es donde quien organiza lee una respuesta a su «se busca» y la elige. Se llega desde la fila de esa respuesta en `contract-photo/wanted/wanted.md`. Elegir es también aceptar el trato por el cartel: queda registrado a nombre de quien organiza, con su correo y la fecha de hoy. Decidido en la pregunta 179 del plan, según la lámina.

Quien organiza no escribe nada al elegir: el trato usa el «A quién llamar» de la hoja, y la pantalla le dice que quien alquila lo verá. Decidido en la pregunta 180 del plan.

Una vez elegida, la pantalla espera a que quien alquila acepte. Mientras tanto se puede retirar la elección, en `contract-photo/reply-withdraw/reply-withdraw.md`, o elegir otra respuesta. Decidido en las preguntas 181 y 183 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | Solo en escritorio: `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva al «se busca». El título es la pieza, con lo que es |
| El aviso | `Notice`. De tipo `info` en `chosen` y en `withdrawn`, `tension` en `expired` y `declined`, y `error` en `failed`. Va lo primero |
| Lo que pide | `Datum` de tipo `plain`: «Pide» y el precio |
| Su pieza | Un título de sección, «Su pieza», y lo que escribió quien respondió, en `body`. Si le conoce alguien del cartel, otra línea `body` lo dice |
| Lo que pasa al elegir | Un párrafo `body` que dice qué le llega a quien alquila y qué verá, y un párrafo `strong` que dice que elegir es aceptar el trato a nombre de quien organiza, que paga y responde si algo se rompe (pregunta 276 del plan) |
| La acción | `Button`. «Elegir esta respuesta», principal, en `open`, `failed`, `withdrawn` y `open-other-chosen`. «Retirar la elección», secundario, en `chosen` |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **El precio y «Su pieza» son los mismos en todos los estados.** Lo que cambia es el aviso, los dos párrafos de lo que pasa al elegir y la acción. En `open-other-chosen` se añade un párrafo `body`, el último de la columna, justo encima de la barra con el botón.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `open` | Abierta | Se llega desde el «se busca» y todavía no se ha elegido ninguna | Sin aviso. «Elegir esta respuesta» es la única acción |
| `chosen` | Elegida, esperando a que acepte | Se ha elegido y quien alquila no ha contestado | El aviso `info` dice que la has elegido y qué pasa si eliges otra o la retiras. «Retirar la elección» es un botón secundario. No hay «Elegir» |
| `expired` | Plazo vencido | Pasó la fecha límite del «se busca» sin trato | El aviso `tension`: «Se acabó el plazo sin trato. Ya no se puede elegir ninguna.» Se lee, y ya no se elige. Mismo texto que en `contract-photo/wanted/wanted.md` |
| `declined` | Quien alquila no puede | Quien alquila ha dicho «No puedo llevarla» | El aviso `tension`, con el megáfono: quien respondió ya no puede llevarla y toca elegir otra. El «se busca» sigue abierto. Se llega desde el correo que le avisa. No hay acción |
| `failed` | No se ha podido elegir | Falla el elegir | El aviso `error`, arriba. Todo lo demás sigue igual y «Elegir esta respuesta» sigue ahí para reintentar |
| `withdrawn` | Elección retirada | Se llega tras retirar la elección con éxito desde `contract-photo/reply-withdraw/reply-withdraw.md` | El aviso `info` arriba: ya no está elegida y se le ha avisado por correo. Lo demás, como en `open`: «Elegir esta respuesta» vuelve a estar en la barra de abajo |
| `open-other-chosen` | Abierta, con otra elegida | Hay otra respuesta elegida y se abre esta | Como `open`, más un párrafo `body` encima del botón que dice qué pasa con la otra elección. «Elegir esta respuesta» es la acción, sin pantalla de confirmar |

- **En `open`, `failed`, `withdrawn` y `open-other-chosen`, «Elegir esta respuesta» es principal y va en la barra de abajo** (en móvil y en tablet) o bajo el texto (en escritorio).
- **En `chosen` no hay barra de abajo:** «Retirar la elección» va en la columna, bajo el texto, en los tres anchos. Lo principal en esa pantalla es esperar, y por eso la acción es secundaria. Decidido en la pregunta 183 del plan.
- **Todo lo que acaba en una acción es un botón,** también el que lleva a una pantalla de confirmar. Decidido en la pregunta 184 del plan.
- **«Retirar la elección» lleva a su pantalla de confirmar.** No retira nada por sí mismo. Ver `contract-photo/reply-withdraw/reply-withdraw.md`.
- **En `declined` y `expired` no hay acción:** la salida es la vuelta atrás, al «se busca». En `declined`, desde ahí se elige otra respuesta.
- **El aviso de `declined` es una copia desligada de `Notice`,** de tipo `tension` con el megáfono en lugar del pictograma de tensión: el componente no deja cambiar el pictograma en una copia. Al construir es el mismo aviso. La lámina lo rotula «Propuesta».
- **Elegir otra respuesta no pasa por una pantalla de confirmar:** desde `wanted` se abre la otra respuesta, en `open-other-chosen`, y se pulsa «Elegir esta respuesta». El párrafo de encima del botón dice que se retira la elección de la otra y se avisa por correo. Decidido en la pregunta 217 del plan.
- **Tras retirar la elección se vuelve aquí,** a la respuesta, en `withdrawn`. Decidido en la pregunta 216 del plan.
- **Cuándo se pasa de `chosen` a `declined`** lo decide el estado del trato, no la pantalla: quien alquila dice «No puedo llevarla» en `contract-photo/deal-accept/deal-accept.md`. Decidido en la pregunta 181 del plan.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. En `open`, `failed`, `withdrawn` y `open-other-chosen`, la acción va en la barra de abajo, fija. En `chosen`, `expired` y `declined`, no hay barra |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La barra, fija, en `open`, `withdrawn` y `open-other-chosen`; sin barra en `chosen` |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera con la marca y la columna de `size.column`, 576 px, centrada. No hay barra: «Elegir esta respuesta» va bajo el texto, a la izquierda, y mide lo que su texto más su relleno. En `chosen`, «Retirar la elección» va donde en móvil. En `withdrawn`, el aviso `info` queda arriba; en `open-other-chosen`, la frase nueva queda justo encima del botón |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.
- **Dibujados en tablet y escritorio, `open` y `chosen`, y los estados de #274, `withdrawn` y `open-other-chosen`.** Los demás estados se colocan igual.
- **Un estado nuevo se dibuja en los tres anchos aunque se espere que se vea igual:** no se da por hecho. Decidido por David el 21 de diciembre de 2026.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El aviso de `failed` recibe el foco,** y el de `declined`, cuando se llega desde el correo.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.

## Textos

| Qué | Texto |
|---|---|
| Título | El nombre de la pieza y lo que es, por ejemplo «Pantalla de bajo 4×10» |
| Vuelta | El nombre de la pieza, por ejemplo «Pantalla de bajo» |
| Precio | Rótulo «Pide» y el precio, «40 €» |
| Sección | «Su pieza», y debajo lo que escribió quien respondió |
| Quién la conoce | «Le conoce alguien del cartel.» |
| Lo que pasa al elegir | «Le enviaremos el trato a su correo. Cuando lo acepte, verá a quién llamar de tu hoja: Ana, 611 111 111.» |
| Aviso de quien organiza | «Al elegirla, aceptas el trato por el cartel: le pagas tú los 40 € y respondes si algo se rompe. Queda registrado a tu nombre, con tu correo ana@correo.es y la fecha de hoy.», en `strong` |
| Acción | «Elegir esta respuesta» |
| Aviso `chosen` | «La has elegido. Le hemos enviado el trato a su correo, y se cierra cuando lo acepte. Hasta entonces puedes retirar la elección o elegir otra; si lo haces, le avisaremos.» |
| Acción `chosen` | «Retirar la elección» |
| Aviso `expired` | «Se acabó el plazo sin trato. Ya no se puede elegir ninguna.» |
| Aviso `declined` | «Quien respondió ya no puede llevarla. Elige otra respuesta.» |
| Aviso `failed` | «No se ha podido elegir. Lo escrito sigue aquí: vuelve a intentarlo.» |
| Aviso `withdrawn` | «Has retirado la elección. Le hemos avisado por correo.» |
| Sobre el botón, en `open-other-chosen` | «Al elegirla, retiramos tu elección de la otra respuesta y se lo decimos por correo.» |

- **«A quién llamar» sale de la hoja,** y la pantalla dice qué nombre y teléfono verá quien alquila. Ana, 611 111 111, es de muestra.
- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien organiza.
- El correo y el teléfono de quien respondió no se enseñan, como en `contract-photo/wanted/wanted.md`.
- Elegir avisa a quien alquila por correo con el enlace del trato. Elegir otra o retirar la elección hace que ese enlace deje de valer y le llegue otro correo. Los correos son texto, sin captura: pregunta 199 del plan.

## Lo que no hace

- No pide nada a quien organiza: ni nombre ni teléfono.
- No deja elegir una respuesta con el plazo vencido.
- No retira la elección sin pasar por su pantalla de confirmar.
- No dice qué se ve en el «se busca» mientras hay una respuesta elegida: eso está en `contract-photo/wanted/wanted.md`, en su estado `with-chosen`.
- No dibuja el caso de que nadie del cartel conozca a quien respondió: todas las capturas llevan la línea «Le conoce alguien del cartel.». Que se omita en ese caso sale de `contract-photo/wanted/wanted.md`.
- No dibuja `failed` ni `declined` en tablet ni en escritorio.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`, en la lámina «3 · Elegir una respuesta, en los tres anchos». Cada tablero se llama `reply-detail / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `open` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1cdc80230f` | ![](captures/open.light.png) | ![](captures/open.dark.png) |
| `chosen` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1ceb365d5e` | ![](captures/chosen.light.png) | ![](captures/chosen.dark.png) |
| `expired` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1cfa668582` | ![](captures/expired.light.png) | ![](captures/expired.dark.png) |
| `declined` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c3f12b0c4fa` | ![](captures/declined.light.png) | ![](captures/declined.dark.png) |
| `failed` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1d07bd2eb7` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `withdrawn` | Móvil, 390 px | `a8eafb66-84d8-80e0-8009-218b2982610b` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open-other-chosen` | Móvil, 390 px | `a8eafb66-84d8-80e0-8009-218d8dbeb447` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open` | Tablet, 768 px | `bc8d00ff-0fd3-8012-8009-1c7c29c83743` | ![](captures/open-tablet.light.png) | ![](captures/open-tablet.dark.png) |
| `chosen` | Tablet, 768 px | `bc8d00ff-0fd3-8012-8009-1c80374c39ae` | ![](captures/chosen-tablet.light.png) | ![](captures/chosen-tablet.dark.png) |
| `withdrawn` | Tablet, 768 px | `a8eafb66-84d8-80e0-8009-21981cb0b915` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open-other-chosen` | Tablet, 768 px | `a8eafb66-84d8-80e0-8009-219826803cec` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open` | Escritorio, 1280 px | `bc8d00ff-0fd3-8012-8009-1c80cc05bdb8` | ![](captures/open-desktop.light.png) | ![](captures/open-desktop.dark.png) |
| `chosen` | Escritorio, 1280 px | `bc8d00ff-0fd3-8012-8009-1c84b766a2fa` | ![](captures/chosen-desktop.light.png) | ![](captures/chosen-desktop.dark.png) |
| `withdrawn` | Escritorio, 1280 px | `a8eafb66-84d8-80e0-8009-2198e5fa0efd` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open-other-chosen` | Escritorio, 1280 px | `a8eafb66-84d8-80e0-8009-21998fe8fd29` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Cada nodo está hecho con copias de los componentes del fichero,** menos el aviso de `declined`, que es una copia desligada. Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en cuatro estados:** `open`, `chosen`, `withdrawn` y `open-other-chosen`.
- **`withdrawn` y `open-other-chosen` están en la página «Sesión · #274»,** `1842b3ae-03d7-807a-8009-216bf2a44e54`, en la lámina «1 · Elegir una respuesta y el «se busca» con una elegida», rotulada «PROPUESTA» hasta que la PR se fusione. Cada uno está en móvil, tablet y escritorio, en la misma lámina, y se dibujaron sin dar por hecho que se ven igual (decidido por David el 21 de diciembre de 2026).
- **`withdrawn` es una copia de `open`** con una copia de `Notice` de tipo `info` como primer hijo de `content`. **`open-other-chosen` es una copia de `open`** con un párrafo `body` más, el último de `content`, encima de la barra con el botón.
- **Los tableros de la confirmación de retirar** (`reply-detail / withdraw-confirm` y `withdraw-waiting`) son de `contract-photo/reply-withdraw/reply-withdraw.md`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
