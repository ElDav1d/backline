# La pieza

Identificador: `gig-sheet-piece`. Es una pantalla, no un componente UI.

## Para qué sirve

Añadir una pieza a la hoja, o cambiarla: es la misma pantalla.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la hoja, con el nombre de la sala |
| El aviso | `Notice`, tipo `error`. Solo en `failed`. Va lo primero |
| Qué pieza es | `TextField` |
| Las especificaciones | `TextField`. Texto libre |
| Quién la pone | `Select`: «Nadie todavía», cada banda del cartel o la sala |
| La acción | `Button`, `primary`, «Guardar» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Se llega desde «Añadir una pieza» | El título es «Añadir una pieza». Quién la pone llega en «Nadie todavía» |
| `filled` | Relleno | Se abre una pieza que ya existe, o se ha escrito todo | El título es el nombre de la pieza |
| `error` | Con error | Se pulsa «Guardar» sin decir qué pieza es | El campo en error, con su mensaje |
| `waiting` | Esperando | Tras pulsar «Guardar» | El botón en `waiting`, con «Guardando…» |
| `failed` | No se ha podido guardar | El guardado falla | El aviso de error, arriba |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **Solo es obligatorio decir qué pieza es.**
- **Una pieza que nadie pone es «Sin cubrir» en la hoja.**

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
- **El selector es un `select` nativo.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Añadir una pieza», o el nombre de la pieza |
| Campos | «Qué pieza es», «Especificaciones» y «Quién la pone» |
| Ejemplos | «Por ejemplo, pantalla de bajo» y «Por ejemplo, 4×10, a 8 Ω» |
| Opciones | «Nadie todavía», cada banda y la sala |
| Error | «Escribe qué pieza es.» |
| Acción | «Guardar»; mientras espera, «Guardando…» |
| Aviso si falla | «No se ha podido guardar la pieza. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- El nombre de una pieza es texto libre: no hay lista cerrada de piezas.
- Una cifra y su unidad no se separan al partir la línea.

## Lo que no hace

- No deja borrar la pieza: ese caso no está dibujado, y se pregunta en el ticket.
- No lleva fotos.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-piece / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1980e05e726e` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1980e2aeda10` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `error` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-19810c073b2b` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `waiting` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-19810e4bcaf4` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1981109034d7` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `filled` | Tablet, 768 px | `c2792e51-39a5-80c6-8009-1981660e2f13` | ![](captures/filled-tablet.light.png) | ![](captures/filled-tablet.dark.png) |
| `filled` | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-198167285dff` | ![](captures/filled-desktop.light.png) | ![](captures/filled-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
