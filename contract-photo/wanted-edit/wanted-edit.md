# Cambiar la fecha límite o el plan B

Identificador: `wanted-edit`. Es una pantalla, no un componente UI.

## Para qué sirve

Quien organiza cambia hasta cuándo se puede responder o qué pasa si no hay trato. Se llega desde `contract-photo/wanted/wanted.md`.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva al «se busca», con el nombre de la pieza |
| «Hasta cuándo» y «Plan B» | Las dos secciones de `contract-photo/wanted-publish/wanted-publish.md`, iguales |
| La acción | `Button`, `primary`, «Guardar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `filled` | Relleno | Así llega | Lo que está publicado, para cambiarlo |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **Los errores, la espera y el fallo son los de publicar:** `error`, `waiting` y `failed` de `contract-photo/wanted-publish/wanted-publish.md`, con los textos de aquí.
- **Se puede cambiar con respuestas y sin ellas,** hasta la fecha límite.
- **Al guardar, vuelve al «se busca».**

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
- **Las dos opciones son un `fieldset` con su `legend`.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Cambiar la fecha límite o el plan B» |
| Campos, opciones y errores | Los de publicar |
| Acción | «Guardar»; mientras espera, «Guardando…» |
| Aviso si falla | «No se ha podido guardar. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- La fecha límite va de hoy al día del concierto.

## Lo que no hace

- No deja cambiar la pieza ni sus especificaciones.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `wanted-edit / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `filled` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f5019905e8` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `filled` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19f9946eee5c` | ![](captures/filled-tablet.light.png) | ![](captures/filled-tablet.dark.png) |
| `filled` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19f9b9f151ac` | ![](captures/filled-desktop.light.png) | ![](captures/filled-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
