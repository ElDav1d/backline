# Publicar un «se busca»

Identificador: `wanted-publish`. Es una pantalla, no un componente UI.

## Para qué sirve

Quien organiza pide en público una pieza que nadie pone. Se llega desde la pieza, `contract-photo/gig-sheet-piece/gig-sheet-piece.md`. Lo que ya está en la hoja se enseña y no se vuelve a pedir: solo se piden la fecha límite y el plan B.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la pieza, con su nombre |
| El aviso | `Notice`, tipo `error`. Solo en `failed`. Va lo primero |
| «Lo que se busca» | Un título de sección, la pieza en `strong` y tres líneas `body`: sus especificaciones, el día con la sala y la ciudad, y quién lo verá |
| «Hasta cuándo» | Un título de sección, `DateTime` de tipo `date` y una línea `body` que dice qué pasa ese día |
| «Plan B» | Un título de sección y un grupo de dos `Option` de tipo `radio`, con su pregunta en `strong` |
| El campo del plan B | Debajo de la opción marcada: un `Select` con «Quién la pone», o un `TextField` con «Con qué se toca» |
| La acción | `Button`, `primary`, «Publicar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | Ninguna opción del plan B marcada y ningún campo debajo |
| `filled` | Relleno, la pone alguien | Se elige «La pone alguien del cartel o la sala» | Debajo de la opción, el selector «Quién la pone» |
| `filled-other` | Relleno, con otra cosa | Se elige «Se toca con otra cosa» | Debajo de la opción, el campo «Con qué se toca» |
| `error` | Con errores | Se pulsa «Publicar» con algo vacío | Cada error, junto a lo suyo. El del plan B va debajo de las opciones, y lleva debajo el mismo hueco que encima, `space.field.message` (pregunta 198) |
| `waiting` | Esperando | Tras pulsar «Publicar» | El botón en `waiting`, con «Publicando…» |
| `failed` | No se ha podido publicar | La publicación falla | El aviso de error, arriba |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **La fecha límite y el plan B son obligatorios.** También el campo que sale debajo de la opción marcada.
- **El plan B se pide con dos opciones a la vista.** Decidido en la pregunta 158 del plan.
- **La fecha límite va de hoy al día del concierto.** Fuera de ahí, error.
- **El mensaje de error lleva debajo el mismo hueco que encima,** `space.field.message`, para que no se pegue a lo siguiente. Decidido por David el 19 de diciembre, en la pregunta 198. En el nodo de `error` lo llevan el campo de la fecha y el mensaje del plan B. Solo se vuelve a sacar la captura de este tablero.
- **El selector ofrece cada banda del cartel y la sala.**
- **Al publicar, se va al «se busca»,** `contract-photo/wanted/wanted.md`.
- **El nodo de `error` usa un `TextField` para la fecha:** al dibujarlo, el componente de fecha no tenía nodo en error. Ahora lo tiene, `DateTime` de tipo `date` en estado `error` (`contract-photo/date-time/date-time.md`). Al construir es el mismo campo de fecha, en error.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: la acción va bajo el contenido, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **Las dos opciones son un `fieldset` con su `legend`,** como dice `contract-photo/option/option.md`.
- **El campo que aparece va justo después de su opción** en el orden del foco. El foco no salta a él.
- **El selector es un `select` nativo.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Publicar un «se busca»» |
| Secciones | «Lo que se busca», «Hasta cuándo» y «Plan B» |
| Quién lo verá | «Es lo que verá cualquiera que tenga el enlace. Nunca nombres ni teléfonos.» |
| Fecha | Rótulo, «Fecha límite». Debajo, «Si ese día no hay trato, entra el plan B.» |
| Pregunta | «¿Qué pasa con la pieza si no hay trato?» |
| Opciones | «La pone alguien del cartel o la sala» y «Se toca con otra cosa» |
| Campos del plan B | «Quién la pone» y «Con qué se toca» |
| Error de la fecha | Vacía, «Elige hasta cuándo se puede responder.». Pasada o posterior al concierto, «Elige un día entre hoy y el del concierto.» |
| Error del plan B | «Elige el plan B.» |
| Error del selector | «Elige quién pone la pieza.» |
| Error de «Con qué se toca» | «Escribe con qué se toca.» |
| Acción | «Publicar»; mientras espera, «Publicando…» |
| Aviso si falla | «No se ha podido publicar. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- No lleva precio: lo pone quien responde.
- No pide nada que ya esté en la hoja.

## Lo que no hace

- No deja cambiar la pieza: eso se hace en su pantalla, antes.
- No enseña cómo quedará la página pública.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `wanted-publish / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19ae0e5afa91` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19add2e360bc` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `filled-other` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19ae050632ee` | ![](captures/filled-other.light.png) | ![](captures/filled-other.dark.png) |
| `error` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f308bd36da` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `waiting` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f35e20190e` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f3a9c5f366` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `filled` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19ae1800f821` | ![](captures/filled-tablet.light.png) | ![](captures/filled-tablet.dark.png) |
| `filled` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19ae21e30bda` | ![](captures/filled-desktop.light.png) | ![](captures/filled-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
