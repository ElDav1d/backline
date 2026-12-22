# La hoja del concierto

Identificador: `gig-sheet`. Es una pantalla, no un componente UI.

## Para qué sirve

La hoja de un concierto: qué piezas se comparten y quién pone cada una. Las piezas van lo primero, porque son el primer problema que hay que resolver. Decidido en las preguntas 141, 142 y 144 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. El título es el nombre de la sala. La vuelta lleva a «Tus conciertos» |
| El aviso | `Notice`. Dice de cuándo son los datos, también con conexión: `info` si la hay y `tension` si no. Va lo primero, bajo la barra |
| El día | La fecha en `strong` y, debajo, un `Link` a la vista del día, «Lo que te toca» |
| La frase | Una línea en `strong` que cuenta lo que falta |
| «Sin cubrir» | Un título de sección y una `ListRow` de tipo `link` por pieza sin cubrir. Solo si hay alguna |
| «Resueltas» | Un título de sección y una `ListRow` de tipo `link` por pieza cubierta o que viaja. Solo si hay alguna |
| «Añadir una pieza» | `Button`, `secondary`. Va al final de la lista |
| Los enlaces | Dos `Link`, «Ver la lista de carga» y «Cambiar los datos del concierto», y un `Button` `secondary`, «Compartir la hoja» |
| La acción | `Button`, `primary`, «Decir qué nos vale» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `with-pieces` | Con piezas | Hay piezas sin cubrir y piezas resueltas | La frase dice cuántas faltan. Lo sin cubrir, arriba; lo resuelto, debajo |
| `all-solved` | Todo resuelto | Todas las piezas están cubiertas o viajan | No hay bloque «Sin cubrir» ni color de tensión. La frase lo celebra |
| `no-pieces` | Sin piezas | La hoja recién creada | Un título, «Las piezas», una frase que dice qué hacer y el botón debajo |
| `failed` | No se ha podido cargar | La hoja no llega | El aviso de error y «Volver a intentarlo». Sin barra de abajo |
| `many-pieces` | Con muchas piezas | Es `with-pieces` con ocho piezas | Enseña por qué lo sin cubrir va arriba: no hay que buscarlo bajando |
| `offline` | Sin conexión | No hay conexión y hay datos guardados en el teléfono | El aviso de tensión dice de cuándo son los datos y que pueden haber cambiado. El resto no cambia y las acciones siguen |

- **La etiqueta de cada pieza lleva su palabra y su forma,** como dice `contract-photo/status-label/status-label.md`: «Sin cubrir» con la raya y el color de tensión; «Cubierta» con el visto y «Viaja» con la furgoneta.
- **«Cubierta» y «Viaja» van en `color.calm`,** en la palabra y en el pictograma. Es el color de calma: dice «resuelto», en oposición al de tensión.
- **Cada fila lleva a su pieza:** `contract-photo/gig-sheet-piece/gig-sheet-piece.md`.
- **En escritorio, «Decir qué nos vale» va al final de la lista,** y a su lado «Añadir una pieza».
- **Las filas de «Cubierta» y «Viaja» de los nodos son copias desligadas de `ListRow`:** el componente no deja cambiar el pictograma ni el color de la etiqueta en una copia. Al construir es la misma fila.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción principal va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción principal va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: las dos acciones van juntas bajo el contenido, a la izquierda, la principal primero |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **El aviso va en el mismo sitio en los tres.** En escritorio ocupa la columna, bajo la cabecera y la barra.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **«Sin cubrir» y «Resueltas» son dos listas,** cada una con su título.
- **La frase que cuenta lo que falta se lee antes que las listas.**
- **Un lector de pantalla anuncia el paso a «Sin conexión» y la vuelta,** no cada cambio de hora. Ver «Leer sin cobertura», en `contract-photo/README.md`.

## Textos

| Qué | Texto |
|---|---|
| Título | El nombre de la sala |
| Día | La fecha entera, con el día de la semana: «Sábado 19 de diciembre» |
| Enlace al día | «Lo que te toca» |
| Frase, si falta algo | «Faltan 2 piezas de 5. Queda faena.» Con sus números |
| Frase, todo resuelto | «Todo resuelto. Mucha mierda.» |
| Sin piezas | «Todavía no hay ninguna. Añade la primera: una pantalla de bajo, la batería, lo que vaya a compartirse. Comencemos ya.» |
| Secciones | «Sin cubrir», «Resueltas» y, sin piezas, «Las piezas» |
| Dato de una pieza | «Nadie la pone todavía», «La pone» y la banda, «La pone la sala», o la banda y «trae el suyo» |
| Acciones | «Añadir una pieza», «Compartir la hoja» y «Decir qué nos vale» |
| Enlaces | «Ver la lista de carga» y «Cambiar los datos del concierto» |
| Aviso si falla | «No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.» |
| Aviso de la última actualización y de sin conexión | Los de la tabla de «Leer sin cobertura», en `contract-photo/README.md` |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Lo sin cubrir va siempre antes que lo resuelto.
- El color nunca va solo: cada estado de una pieza lleva su palabra y su forma.

## Lo que no hace

- No ordena ni filtra las piezas a mano.
- No enseña el «se busca» ni el trato: son de otros tickets.
- «Cambiar los datos del concierto» y «Compartir la hoja» no tienen pantalla dibujada aquí.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `with-pieces` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198bc4600585` | ![](captures/with-pieces.light.png) | ![](captures/with-pieces.dark.png) |
| `all-solved` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198c3ae5bcb7` | ![](captures/all-solved.light.png) | ![](captures/all-solved.dark.png) |
| `no-pieces` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198c3eb4d201` | ![](captures/no-pieces.light.png) | ![](captures/no-pieces.dark.png) |
| `failed` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198c41680cc1` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `with-pieces` | Tablet, 768 px | `c2792e51-39a5-80c6-8009-198c72611b5a` | ![](captures/with-pieces-tablet.light.png) | ![](captures/with-pieces-tablet.dark.png) |
| `with-pieces` | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-198c75d15949` | ![](captures/with-pieces-desktop.light.png) | ![](captures/with-pieces-desktop.dark.png) |
| `many-pieces` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18c99a62c914` | ![](captures/many-pieces.light.png) | ![](captures/many-pieces.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en dos estados,** `with-pieces` y `offline`. Los demás se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.

Los tres de `offline` son de otra página, «Sesión 12 · #60 · leer sin cobertura», `a8eafb66-84d8-80e0-8009-21c78d69cf6d`. `offline` es una copia de `with-pieces`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `offline` | Móvil, 390 px | `gig-sheet / offline` | `a8eafb66-84d8-80e0-8009-21c932ee7bcb` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `offline` | Tablet, 768 px | `gig-sheet / offline / tablet` | `a8eafb66-84d8-80e0-8009-21c932ee7c3d` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `offline` | Escritorio, 1280 px | `gig-sheet / offline / desktop` | `a8eafb66-84d8-80e0-8009-21c932ee7caf` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **El aviso de tensión de estos tres tableros es una copia desligada de `Notice`:** la herramienta de diseño no deja cambiar el pictograma en una copia del componente. Al construir es el mismo aviso.
- **Los tableros con conexión no se han redibujado y no enseñan el aviso de información.** Va igual, en el mismo sitio.
