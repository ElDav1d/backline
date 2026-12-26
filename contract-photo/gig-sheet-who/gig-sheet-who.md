# ¿Quién eres?

Identificador: `gig-sheet-who`. Es una pantalla, no un componente UI.

## Para qué sirve

Lo primero que ve quien abre el enlace de una hoja. Dice su nombre, su banda y su papel en ella, sin correo ni contraseña, para que el resto del cartel sepa quién dice cada cosa. Decidido en la pregunta 141 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `no-back` |
| El texto | Un párrafo `body` |
| El nombre | `TextField` |
| La banda | `Select`, con las bandas del cartel |
| El papel | `TextField`. Texto libre: cada uno lo dice con sus palabras. Decidido el 15 de diciembre |
| La línea y su enlace | «La línea junto al botón y el enlace», en `contract-photo/data-policy/data-policy.md`. Lo último del contenido, justo antes de la acción |
| La acción | `Button`, `primary`, «Ver la hoja» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | Tres preguntas y una acción |
| `filled` | Relleno | Se ha respondido a todo | Lo escrito, en tinta |
| `error` | Con errores | Se pulsa «Ver la hoja» con algo vacío | Cada error junto a su campo |

- **Se comprueba al pulsar la acción, no antes.**
- **Los tres datos son obligatorios.**
- **Con errores, el foco va al primer campo con error.**
- **No tiene estado de espera ni de fallo:** no están dibujados. Si guardar estos datos puede tardar o fallar, falta en la foto y se dice en el ticket.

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
- **El selector es un `select` nativo.**

## Textos

| Qué | Texto |
|---|---|
| Título | «¿Quién eres?» |
| Texto | «Para que el resto del cartel sepa quién dice cada cosa. No necesitas correo ni contraseña.» |
| Campos | «Tu nombre», «Tu banda» y «Tu papel en la banda» |
| Ejemplos | «Por ejemplo, Ana», «Elige una banda» y «Por ejemplo, batería» |
| Errores | «Escribe tu nombre.», «Elige tu banda.» y «Escribe qué haces en la banda.» |
| Línea junto al botón | «David Vivó, responsable de bookliner, guarda tu nombre y tu papel para que se sepa quién dijo qué. Puedes pedir verlos, corregirlos o borrarlos.» |
| Enlace a la política | «Qué hacemos con tus datos» |
| Acción | «Ver la hoja» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- No pide correo ni contraseña.
- El papel no es una lista cerrada.

## Lo que no hace

- No deja crear una banda que no esté en el cartel.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-who / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los tres de `filled` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198af652438e` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26dda0ed4aa5` | Sin captura | Sin captura |
| `error` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198aff0f550f` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `filled` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26dda0ed4a86` | Sin captura | Sin captura |
| `filled` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26dda0ed3e94` | Sin captura | Sin captura |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El dibujo de los demás estados es anterior a la línea,** que se coloca igual. Sus capturas tampoco la llevan.
- **Los ficheros `filled` de `captures/` son de los nodos anteriores,** sin la línea: `c2792e51-39a5-80c6-8009-198afac9ad39`, `c2792e51-39a5-80c6-8009-198b2fb8d132` y `c2792e51-39a5-80c6-8009-198b31133fa5`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
