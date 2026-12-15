# Qué nos vale

Identificador: `gig-sheet-choices`. Es una pantalla, no un componente UI.

## Para qué sirve

Una banda dice, pieza a pieza, si le vale lo que hay o trae lo suyo. Todas las piezas en una sola pantalla. Decidido en la pregunta 141 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la hoja |
| El aviso | `Notice`, tipo `error`. Solo en `failed`. Va lo primero |
| El texto | Un párrafo `body` que dice por qué banda se responde |
| Un grupo por pieza | El nombre de la pieza en `strong`; un párrafo `body` con quién la pone y sus especificaciones; dos `Option` de tipo `radio`, «Nos vale» y «Traemos lo nuestro»; y, si ya hay respuesta, un párrafo `body` con quién la dio y cuándo |
| La acción | `Button`, `primary`, «Guardar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `none` | Sin responder | La primera vez | Ninguna opción viene marcada: no se decide por nadie |
| `partial` | A medias | Hay piezas con respuesta y piezas sin ella | Lo respondido dice quién lo dijo y cuándo |
| `all` | Todo respondido | Cada pieza tiene su respuesta | Se puede cambiar y volver a guardar |
| `waiting` | Esperando | Tras pulsar «Guardar» | El botón en `waiting`, con «Guardando…» |
| `failed` | No se ha podido guardar | El guardado falla | El aviso de error, arriba. Lo marcado sigue en su sitio |

- **Se puede guardar sin responder a todo.** Por eso no hay estado de error por campo.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.**
- **Si no se ha podido guardar, el aviso va arriba y el foco va a él.**
- **Quién dio la respuesta se dice con su nombre y su papel,** los de `contract-photo/gig-sheet-who/gig-sheet-who.md`.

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
- **Cada pieza es un grupo de opciones,** y su nombre es el del grupo. Dentro se elige con las flechas.
- **Cada opción se pulsa en toda su fila.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Qué nos vale» |
| Texto | «Respondes por» y la banda, y «Dilo pieza a pieza.» |
| De cada pieza | «La pone» y la banda, «Lo pone la sala» o «Nadie la pone todavía», y sus especificaciones |
| Opciones | «Nos vale» y «Traemos lo nuestro» |
| Quién lo dijo | «Lo dijo Ana, batería, el 12 de diciembre.» Si fue hoy, «hoy» |
| Acción | «Guardar»; mientras espera, «Guardando…» |
| Aviso si falla | «No se ha podido guardar. Lo marcado sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Todas las piezas, en una sola pantalla.
- Ninguna opción viene marcada de entrada.

## Lo que no hace

- No deja quitar una respuesta ya dada, solo cambiarla: ese caso no está dibujado.
- No responde por otra banda.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-choices / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `none` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198d1c1008ed` | ![](captures/none.light.png) | ![](captures/none.dark.png) |
| `partial` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198d20ff3ab3` | ![](captures/partial.light.png) | ![](captures/partial.dark.png) |
| `all` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198d512ad7cd` | ![](captures/all.light.png) | ![](captures/all.dark.png) |
| `waiting` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198d55ef52d5` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198d5a7c5ba6` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `partial` | Tablet, 768 px | `c2792e51-39a5-80c6-8009-198db778f6e6` | ![](captures/partial-tablet.light.png) | ![](captures/partial-tablet.dark.png) |
| `partial` | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-198dbaa1090b` | ![](captures/partial-desktop.light.png) | ![](captures/partial-desktop.dark.png) |
| `sample-320` | Muestra, 320 px | `03a46d67-49b0-8045-8009-19942a494f25` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
