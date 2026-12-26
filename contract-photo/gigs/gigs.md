# Tus conciertos

Identificador: `gigs`. Es una pantalla, no un componente UI.

## Para qué sirve

La lista de los conciertos que organizas: de un vistazo, cuántas piezas tiene resueltas cada uno y si falta algo. Es la pantalla a la que lleva la marca. Cada concierto lleva a su hoja, `contract-photo/gig-sheet/gig-sheet.md`, salvo el que tiene un resultado por marcar, que lleva a la página del trato. Decidido en las preguntas 250 a 252 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, un estilo de `contract-photo/text/text.md` o la fila de un concierto, que está más abajo.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `no-back`. El título es «Tus conciertos» |
| El aviso | `Notice`, tipo `error`. Solo en `failed` |
| «Próximos» | Un título de sección y una fila por concierto. Solo si hay alguno |
| «Pasados» | Un título de sección y una fila por concierto. Solo si hay alguno |
| El texto | Un párrafo en el estilo `body`. Solo en `empty` |
| «Volver a intentarlo» | `Button`, `secondary`. Solo en `failed`, bajo el aviso |
| El enlace a la política | `Link`, «Qué hacemos con tus datos». Lleva a `contract-photo/data-policy/data-policy.md`, en la misma pestaña. Es lo último del contenido y sale en todos los estados. En móvil y en tablet, por encima de la barra de abajo; en escritorio, en su propia fila, debajo de «Añadir un concierto» |
| La acción | `Button`, `primary`, «Añadir un concierto». Lleva a `contract-photo/gig-sheet-create/gig-sheet-create.md`. No sale en `failed` |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **Entre una fila y la siguiente no hay hueco:** las separa la línea de abajo de cada fila.

## La fila de un concierto

Se llama `GigRow` en los nodos. **Es una pieza de esta pantalla, no una variante de `ListRow`:** su título va en la voz de las ciudades y lleva dos líneas más, el día y la sala. Todo lo demás es de `contract-photo/list-row/list-row.md`, en su variante `link`: los rellenos y los huecos, la línea de abajo, la flecha, el foco, la pulsada, dónde va la etiqueta si no cabe y cómo se usa con teclado y con lector de pantalla.

De arriba abajo:

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La ciudad | `city` | El estilo `city`. A su derecha, la flecha, centrada en el alto de su primera línea |
| El día | `date` | El estilo `strong`. La fecha con el día de la semana |
| La sala | `venue` | El estilo `body` |
| El recuento | `datum` | El estilo `body`. Cuántas piezas están resueltas |
| La etiqueta | `StatusLabel` | A la derecha del recuento. Dice si falta algo |

- **El texto va en `color.ink`,** salvo el de la etiqueta.
- **Una pieza resuelta es la que está cubierta o viaja,** como en «Resueltas» de la hoja.

### Los casos de la fila

| Identificador | Cuándo | Recuento | Etiqueta |
|---|---|---|---|
| `covered` | Próximo, con todas las piezas resueltas | «5 de 5 resueltas» | «Todo resuelto», nivel `solved`, con `pictograms/check.svg` |
| `missing` | Próximo, con alguna pieza sin cubrir | «4 de 5 resueltas» | «Falta 1» o «Faltan 2», nivel `pending`, con `pictograms/dash.svg` |
| `no-pieces` | La hoja no tiene piezas | «Todavía sin piezas» | No lleva |
| `to-mark` | Pasado, con el resultado de algún trato sin marcar | «¿Cumplió Juan?», en el sitio del recuento | «Sin marcar», nivel `pending`, con `pictograms/dash.svg` |
| `past` | Pasado, sin nada por marcar | «5 de 5 resueltas» | No lleva |
| `no-city` | La hoja no tiene ciudad | El que le toque | La que le toque |
| `long-city` | El nombre de la ciudad no cabe en una línea | El que le toque | La que le toque |

- **La fila de `to-mark`, «¿Cumplió Juan?», lleva a la página del trato** mientras quede algo por marcar: `contract-photo/deal-outcome/deal-outcome.md`. Sin nada por marcar, a la hoja, como las demás.
- **`to-mark` pregunta por quien alquiló la pieza,** con su nombre. Si hay varios sin marcar, sale el primero; al marcarlo, sale el siguiente.
- **Sin ciudad, la sala sube al título,** en el estilo `subheading`, y no se repite debajo. La voz de las ciudades es solo para nombres de ciudad.
- **Una ciudad larga parte en las líneas que necesite** y la fila crece hacia abajo. Nada se corta.

### Los estados de la fila

Son los de `ListRow` con enlace: `rest`, `focus`, `pressed` y `pressed-focus`. En la pulsada, la ciudad, el día, la sala, el recuento, la etiqueta y la flecha toman los colores del otro tema.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `with-gigs` | Con conciertos | Organizas alguno | «Próximos» y, debajo, «Pasados» |
| `empty` | Sin ninguno | No organizas ninguno | El texto que dice qué hacer y la acción. Sin títulos de sección |
| `failed` | No se ha podido cargar | La lista no llega | El aviso de error y «Volver a intentarlo». Sin barra de abajo |

- **«Próximos» va del más cercano al más lejano,** y «Pasados», del más reciente al más antiguo.
- **Un concierto pasa a «Pasados» al día siguiente,** que es cuando se puede marcar su resultado. El de hoy está en «Próximos».

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: la acción va al final de la lista, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de los tableros, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro, con una excepción: el enlace a la política va antes de la acción en móvil y en tablet, y debajo de ella en escritorio.
- **«Volver a intentarlo» va bajo el aviso en los tres,** a la izquierda, y mide lo que su texto más su relleno.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo. La excepción, en escritorio: el enlace a la política recibe el foco antes que «Añadir un concierto», aunque se ve debajo. Decidido por David el 26 de diciembre de 2026, en la pregunta 270 del plan.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **«Próximos» y «Pasados» son dos listas,** cada una con su título.
- **El enlace de cada fila es su título:** la ciudad o, si no la hay, la sala. El día, la sala, el recuento y la etiqueta se leen después, como texto.

## Textos

| Qué | Texto |
|---|---|
| Título | «Tus conciertos» |
| Secciones | «Próximos» y «Pasados» |
| Día | La fecha con el día de la semana, sin año: «Viernes 8 de enero» |
| Recuento | «4 de 5 resueltas», con sus números. Sin piezas, «Todavía sin piezas» |
| Etiqueta | «Todo resuelto», «Falta 1», «Faltan 2», con su número, y «Sin marcar» |
| Pregunta de un concierto pasado | «¿Cumplió Juan?», con el nombre de quien alquiló la pieza |
| Sin ninguno | «Todavía no tienes ninguno. Añade el primero y apunta qué se comparte esa noche y quién lo pone. Comencemos ya.» |
| Acción | «Añadir un concierto» |
| Aviso si falla | «No se han podido cargar tus conciertos. Comprueba la conexión y vuelve a intentarlo.» |
| Acción si falla | «Volver a intentarlo» |
| Enlace a la política | «Qué hacemos con tus datos» |

- **Los nombres de personas y salas, las ciudades y las fechas de los tableros son de muestra.**

## Requisitos propios

- Solo salen los conciertos que organiza quien está identificado.
- Si falta algo se ve sin abrir la hoja, y nunca solo por el color: lo dicen la palabra y la forma de la etiqueta.

## Lo que no hace

- No agrupa los conciertos en giras.
- No busca, no filtra y no deja cambiar el orden.
- No borra un concierto.
- No enseña los conciertos que no organizas.
- No se lee sin cobertura: no lleva el aviso de la última actualización.
- No marca el resultado: eso se hace en `contract-photo/deal-outcome/deal-outcome.md`.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 13 · #193 · la lista de conciertos», `eceb016d-9f7f-8037-8009-22f4e75f71cf`, del archivo de Penpot que dice `contract-photo/README.md`. Los tres de `with-gigs` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

La pantalla. Cada tablero se llama `gigs / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`:

| Estado | Ancho | Identificador del nodo |
|---|---|---|
| `with-gigs` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26dc751820ff` |
| `with-gigs` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26dc7518680e` |
| `with-gigs` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26dc7518e6b2` |
| `empty` | Móvil, 390 px | `eceb016d-9f7f-8037-8009-22f6eaca1248` |
| `empty` | Tablet, 768 px | `eceb016d-9f7f-8037-8009-22f710895f77` |
| `empty` | Escritorio, 1280 px | `eceb016d-9f7f-8037-8009-22f743d53b73` |
| `failed` | Móvil, 390 px | `eceb016d-9f7f-8037-8009-22f77a535853` |
| `failed` | Tablet, 768 px | `eceb016d-9f7f-8037-8009-22f7a3fbbc2b` |
| `failed` | Escritorio, 1280 px | `eceb016d-9f7f-8037-8009-22f7c9673d47` |

La fila, suelta. Cada tablero se llama `GigRow / <caso o estado>`:

| Caso o estado | Identificador del nodo |
|---|---|
| `covered` | `eceb016d-9f7f-8037-8009-22f50c9692c7` |
| `missing` | `eceb016d-9f7f-8037-8009-22f523fea1c1` |
| `no-pieces` | `eceb016d-9f7f-8037-8009-22f5911f04fb` |
| `no-city` | `eceb016d-9f7f-8037-8009-22f5969ac7b5` |
| `to-mark` | `eceb016d-9f7f-8037-8009-22f59c125040` |
| `past` | `eceb016d-9f7f-8037-8009-22f5a1ac8dba` |
| `long-city` | `eceb016d-9f7f-8037-8009-22f5a6e8f2da` |
| `focus` | `eceb016d-9f7f-8037-8009-22f529a31ef9` |
| `pressed` | `eceb016d-9f7f-8037-8009-22f52ef95363` |
| `pressed-focus` | `eceb016d-9f7f-8037-8009-22f5345808f4` |

- **No hay capturas:** se sacan al implementar la vista (pregunta 208 del plan).
- **El dibujo de `empty` y de `failed` es anterior al enlace a la política,** que se coloca igual.
- **Las filas sueltas miden 358 px de ancho,** el de la lista en un móvil de 390 px. El ancho no es de la fila.
- **La fila es una copia desligada de `ListRow`,** con las partes que añade. Lo que mide lo que comparten sale de la ficha de `ListRow`.
- **La línea de abajo de cada fila no se ve en los tableros:** es el fallo de la herramienta de diseño que cuenta `contract-photo/README.md`. El nodo la lleva, con `border.rule` y `color.ink`, y es contrato en los dos temas.
- **En los nodos, el hueco de la flecha por arriba está puesto a mano,** para centrarla en la primera línea del título.
- **En los nodos de la fila pulsada, los colores están enlazados a los tokens `color.inverse.*`,** como en `ListRow`.
- **El texto al 200 % y el ancho de 320 px no están dibujados:** se comprueban al construir.
