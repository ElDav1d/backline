# Confirmar la cancelación de un trato

Identificador: `deal-cancel`. Es una pantalla, no un componente UI.

## Para qué sirve

Cancelar un trato no se puede deshacer y avisa a la otra parte: se confirma en su propia pantalla. Sale al pulsar «Cancelar el trato» en `contract-photo/deal/deal.md`, hasta el día del concierto incluido. La usan las dos partes, y cada una lee lo suyo. Decidido en la pregunta 191 del plan, y por el camino de la pregunta 184: lo que acaba en una acción es un botón, aunque pase antes por una pantalla de confirmar.

Al terminar, quien cancela vuelve a la página del trato, ya «Cancelado»: `supplier-done` u `organizer-done` en `contract-photo/deal/deal.md`.

Es la misma pantalla que `contract-photo/deal-decline/deal-decline.md`, con otro texto.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`, con la pregunta «¿Cancelas el trato?» como título. La vuelta, con el nombre de la pieza, lleva a la página del trato sin cancelar nada |
| El aviso | `Notice` de tipo `error`. Solo en los estados de fallo. Va lo primero |
| La consecuencia | Un párrafo `body`: a quién se avisa, qué pasa y que queda escrito quién cancela y cuándo |
| «No se puede deshacer.» | En `strong` |
| La acción | `Button`, de peligro, «Cancelar el trato» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **No se pide motivo, y la pantalla no distingue una cancelación tardía:** el trato ya guarda quién y cuándo (pregunta 191).

## Estados de la pantalla

| Identificador | Quién | Estado | Cuándo | Cómo se ve |
|---|---|---|---|---|
| `supplier-confirm` | Alquila | Confirmar | Pulsó «Cancelar el trato» | Dice que se avisará a quien organiza y que ya no tendrá que llevar la pieza. Que no se puede deshacer. El botón de peligro |
| `supplier-waiting` | Alquila | Cancelando | Tras pulsar la acción | El botón espera y dice «Cancelando…» |
| `supplier-failed` | Alquila | No se ha podido | Falla la cancelación | El aviso de error arriba. El trato sigue como estaba y se puede reintentar |
| `organizer-confirm` | Organiza | Confirmar | Pulsó «Cancelar el trato» | Lo mismo, con lo que le toca a quien organiza: se avisará a quien alquila y entra el plan B, con su nombre |
| `organizer-waiting` | Organiza | Cancelando | Tras pulsar la acción | El botón espera y dice «Cancelando…» |
| `organizer-failed` | Organiza | No se ha podido | Falla la cancelación | El aviso de error arriba. El trato sigue como estaba y se puede reintentar |
| `supplier-confirm-tablet` | Alquila | Confirmar | | El de móvil, en tablet |
| `supplier-confirm-desktop` | Alquila | Confirmar | | El de móvil, en escritorio |

- **Es una de las dos pantallas de esta foto con el botón de peligro,** con `contract-photo/deal-decline/deal-decline.md`. Sus reglas están en `contract-photo/button/button.md`.
- **Aquí el fallo se dice en la propia pantalla,** con el aviso de error junto al botón de peligro. Es lo que dibuja la lámina 9, aprobada por David el 18 de diciembre sin cambios. La pregunta 200 del plan extiende a esta pantalla, para las dos partes, la excepción a la pregunta 127 que la 185 dio para «No puedo llevarla»: el aviso de error, la consecuencia y el botón de peligro para reintentar, en la misma pantalla. El cierre de un «se busca» no cambia.
- **Las dos dicen «Queda escrito que lo cancelaste tú y cuándo».** El producto ya guarda ese dato (pregunta 38) y se lo dice a quien cancela antes de que lo haga.
- **Atrás vuelve al trato sin cancelar.**

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera de producto y la columna de `size.column`, 576 px, centrada. No hay barra: la acción va bajo el texto, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Los tres anchos están dibujados en `supplier-confirm`.** La de quien organiza solo cambia el texto.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página.**
- **Al llegar a la pantalla, el foco va al título.**
- **El foco no empieza en el botón,** sino en el título: la acción no se hace con un Intro de más.
- **El aviso de un fallo recibe el foco,** como el de los fallos de `contract-photo/wanted/wanted.md`.

## Textos

| Qué | Texto |
|---|---|
| Título | «¿Cancelas el trato?» |
| Consecuencia, alquila | «Le avisaremos a Ana, que organiza, y ya no tendrás que llevar tu pantalla de bajo. Queda escrito que lo cancelaste tú y cuándo.» |
| Consecuencia, organiza | «Le avisaremos a Juan, que alquila, y entra el plan B: se toca con la pantalla que hay en la sala. Queda escrito que lo cancelaste tú y cuándo.» El plan B es una de tres formas (pregunta 257): «La primera banda pone la pieza.», «la sala pone la pieza.» o «se toca con…» y con qué |
| Aviso final | «No se puede deshacer.» |
| Acción | «Cancelar el trato»; mientras espera, «Cancelando…» |
| Aviso si no se cancela | «No se ha podido cancelar el trato. Vuelve a intentarlo.» |

- **Las capturas y los nodos de quien organiza todavía dicen «tocar con…».** Manda el texto de esta ficha.
- **Los nombres de personas, bandas y salas, y las fechas de las capturas son de muestra.**

## Requisitos propios

- Lo hace cualquiera de las dos partes, hasta el día del concierto incluido.

## Lo que no hace

- No pide motivo de la cancelación, «de momento» (pregunta 191).
- No lleva un segundo botón para volver: eso lo hace la barra de arriba.
- No distingue una cancelación tardía.
- No dibuja la de quien organiza en tablet ni en escritorio, ni la espera y el fallo en ellos.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, lámina «9 · Cancelar el trato», del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `cancel / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los dos tableros `cancel / supplier-done` y `cancel / organizer-done`, de la misma lámina, son la página del trato ya cancelada y están en `contract-photo/deal/deal.md`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `supplier-confirm` | Móvil, 390 px | `cancel / supplier-confirm` | `bc8d00ff-0fd3-8012-8009-1d72cd87c7b2` | ![](captures/supplier-confirm.light.png) | ![](captures/supplier-confirm.dark.png) |
| `supplier-waiting` | Móvil, 390 px | `cancel / supplier-waiting` | `bc8d00ff-0fd3-8012-8009-1d7320db92f5` | ![](captures/supplier-waiting.light.png) | ![](captures/supplier-waiting.dark.png) |
| `supplier-failed` | Móvil, 390 px | `cancel / supplier-failed` | `bc8d00ff-0fd3-8012-8009-1d736f789bb4` | ![](captures/supplier-failed.light.png) | ![](captures/supplier-failed.dark.png) |
| `organizer-confirm` | Móvil, 390 px | `cancel / organizer-confirm` | `bc8d00ff-0fd3-8012-8009-1d74264f083f` | ![](captures/organizer-confirm.light.png) | ![](captures/organizer-confirm.dark.png) |
| `organizer-waiting` | Móvil, 390 px | `cancel / organizer-waiting` | `bc8d00ff-0fd3-8012-8009-1d7472acbafc` | ![](captures/organizer-waiting.light.png) | ![](captures/organizer-waiting.dark.png) |
| `organizer-failed` | Móvil, 390 px | `cancel / organizer-failed` | `bc8d00ff-0fd3-8012-8009-1d74c6dd0edf` | ![](captures/organizer-failed.light.png) | ![](captures/organizer-failed.dark.png) |
| `supplier-confirm-tablet` | Tablet, 768 px | `cancel / supplier-confirm / tablet` | `bc8d00ff-0fd3-8012-8009-1d76081d5997` | ![](captures/supplier-confirm-tablet.light.png) | ![](captures/supplier-confirm-tablet.dark.png) |
| `supplier-confirm-desktop` | Escritorio, 1280 px | `cancel / supplier-confirm / desktop` | `bc8d00ff-0fd3-8012-8009-1d7651323600` | ![](captures/supplier-confirm-desktop.light.png) | ![](captures/supplier-confirm-desktop.dark.png) |

- **El botón de peligro está dibujado como una copia del botón `primary` en reposo,** con el relleno y el borde de `color.danger-fill` y el rótulo de `color.on-danger`, y no como una copia de la variante `danger`. Al construir es la variante de peligro de `contract-photo/button/button.md`.
- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
