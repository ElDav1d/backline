# Añadir un concierto

Identificador: `gig-sheet-create`. Es una pantalla, no un componente UI.

## Para qué sirve

El formulario con el que alguien del cartel añade un concierto. Al guardarlo se crea su hoja. Todo en una pantalla, en cuatro secciones.

**Se llamaba «Crear la hoja» hasta el 22 de diciembre de 2026.** El concierto es la noche, y la hoja, lo que se apunta de ella: este formulario pide los datos de la noche. Decidido en la pregunta 252 del plan. El identificador no cambia.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a «Tus conciertos» |
| El aviso | `Notice`, tipo `error`. Solo en `failed`. Va lo primero |
| «El concierto» | Un título de sección y cuatro campos: el día, `DateTime` de tipo `date`; la sala, la ciudad y la dirección, `TextField` |
| «A quién llamar» | Un título de sección y dos `TextField`: nombre y teléfono |
| «Horarios» | Un título de sección, un párrafo `body` y tres `DateTime` de tipo `time`: prueba de sonido, concierto y final. Van uno debajo de otro |
| «Las bandas del cartel» | Un título de sección, un `TextField` por banda, que se llaman «Banda 1», «Banda 2»…, y un `Button` `secondary`, «Añadir otra banda» |
| La línea y su enlace | «La línea junto al botón y el enlace», en `contract-photo/data-policy/data-policy.md`. Lo último del contenido, justo antes de la acción |
| La acción | `Button`, `primary`, «Añadir un concierto» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | Cada campo enseña un ejemplo o su formato. Llega con dos bandas |
| `filled` | Relleno | Se ha escrito todo | Nada se comprueba mientras se escribe |
| `error` | Con errores | Se pulsa «Añadir un concierto» con algo obligatorio vacío | Cada error junto a su campo |
| `waiting` | Esperando | Tras pulsar «Añadir un concierto» | El botón en `waiting`, con «Añadiendo…» |
| `failed` | No se ha podido añadir | El guardado falla | El aviso de error, arriba. Todo lo escrito sigue en su sitio |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **Solo son obligatorios el día, la sala, la ciudad y la primera banda.**
- **Los campos de fecha y de hora no crecen con el ancho:** miden lo que su formato.
- **Al guardar sin estar identificado,** sale `contract-photo/identify-email/identify-email.md`, y al volver lo escrito sigue ahí.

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
- **«Añadir otra banda» añade un campo y le lleva el foco.**
- **Cada sección es un grupo con su título.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Añadir un concierto» |
| Secciones | «El concierto», «A quién llamar», «Horarios» y «Las bandas del cartel» |
| Campos | «Día del concierto», «Sala», «Ciudad», «Dirección», «Nombre», «Teléfono», «Prueba de sonido», «Concierto», «Final», «Banda 1», «Banda 2» |
| Ejemplos | «Por ejemplo, la sala de siempre», «Por ejemplo, Vitoria-Gasteiz», «Por ejemplo, Calle Mayor, 12», «Por ejemplo, Ana», «Por ejemplo, 600 000 000», «Por ejemplo, tu banda», «Por ejemplo, la banda de fuera» |
| Texto de horarios | «Si todavía no se saben, déjalos vacíos.» |
| Errores | «Elige el día del concierto.», «Escribe el nombre de la sala.», «Escribe la ciudad.» y «Escribe al menos una banda.» |
| Línea junto al botón | «David Vivó, responsable de bookliner, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.» |
| Enlace a la política | «Qué hacemos con tus datos» |
| Acciones | «Añadir otra banda» y «Añadir un concierto»; mientras espera, «Añadiendo…» |
| Aviso si falla | «No se ha podido añadir el concierto. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**
- **En las capturas rellenas, la ciudad es «Vitoria-Gasteiz» y la dirección «Calle Mayor, 12»,** sin la ciudad dentro. La muestra de la dirección del dato (`contract-photo/datum/datum.md`) sí lleva la ciudad, y el ejemplo del campo «Dirección» no.

## Requisitos propios

- Una hoja lleva las bandas que haga falta.
- Los horarios son opcionales.

## Lo que no hace

- No tiene pasos: es una sola pantalla.
- No deja quitar una banda: ese caso no está dibujado, y se pregunta en el ticket.
- No pide las piezas: se añaden después, en la hoja.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 10 · #296 · el campo Ciudad en la hoja del concierto», `b159de15-d571-801c-8009-2067453e072a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-create / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los tres de `filled` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `b159de15-d571-801c-8009-2067f9d7bb15` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26dee7890327` | Sin captura | Sin captura |
| `error` | Móvil, 390 px | `b159de15-d571-801c-8009-2067f9d7bb9d` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `failed` | Móvil, 390 px | `b159de15-d571-801c-8009-2067f9d7bbef` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `waiting` | Móvil, 390 px | `b159de15-d571-801c-8009-2067f9d7bc39` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `filled` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26dee78902df` | Sin captura | Sin captura |
| `filled` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26dee788c1c6` | Sin captura | Sin captura |

- **Las capturas de esta carpeta son anteriores al campo «Ciudad» y al nombre «Añadir un concierto»:** dicen «Crear la hoja». Se vuelven a sacar al implementar la vista (ver «Las capturas» en `docs/agents/contract-photo.md`, decidido en la pregunta 208).
- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El dibujo de los demás estados es anterior a la línea,** que se coloca igual. Sus capturas tampoco la llevan.
- **Los ficheros `filled` de `captures/` son de los nodos anteriores,** sin la línea: `b159de15-d571-801c-8009-2067f9d7bb59`, `b159de15-d571-801c-8009-2067f9d7bc7e` y `b159de15-d571-801c-8009-2067f9d7bcc2`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
