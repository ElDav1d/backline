# Desplegable

Identificador: `Disclosure`.

## Para qué sirve

Guarda un bloque de texto que no hace falta a primera vista y lo enseña al abrirlo, dentro de la misma página. Nació en la página del trato, para «Todo lo acordado»: el tercer nivel de su jerarquía (pregunta 168). Con teclado y con lector de pantalla se abre como un `<details>` del navegador.

Nace en la vista del trato y solo pasa al paquete de componentes UI cuando otra pantalla lo use.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `Disclosure` | Una columna con borde, sin fondo. Es el control entero: se abre pulsando en cualquier sitio de ella |
| El título | `summary` | Una fila con el título, en estilo `subheading`, y la flecha a la derecha |
| La flecha | `chevron` | El pictograma `pictograms/chevron.svg`. Hacia abajo, cerrado. Hacia arriba, abierto |
| La pista | (el texto bajo el título) | Una línea de texto `body` bajo el título. Solo cerrado |
| El contenido | `terms` | Solo abierto. Una columna de bloques |
| Un bloque | `bloque` | Un título `subheading` y uno o más párrafos `body` |
| El anillo de foco | `focus ring` | Un marco por fuera de la caja. Aparece con el foco del teclado |

- **Cerrado, la caja lleva el título, la flecha y la pista.** Abierto, la pista desaparece y en su lugar va el contenido, dentro de la misma caja.
- **El título, la pista y el contenido los pone quien lo usa.** El componente no sabe nada del trato.
- **La caja ocupa el ancho de la columna donde se pone.** El nodo mide 358 px, la columna de móvil.

## Estados

Dos propiedades en el nombre del nodo: si está cerrado o abierto, y el estado. No tiene variantes. Cada estado se distingue por una forma, no por el color.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Cerrado en reposo | `closed-rest` | La flecha hacia abajo y la pista bajo el título. Es la forma de partida |
| Cerrado con foco | `closed-focus` | El de reposo más el anillo de foco, por fuera |
| Cerrado pulsado | `closed-pressed` | Mientras dura el toque, la caja y lo de dentro pasan a los colores del otro tema |
| Cerrado pulsado con foco | `closed-pressed-focus` | El de pulsado más el anillo de foco |
| Abierto en reposo | `open-rest` | La flecha hacia arriba, el contenido dentro de la caja y sin pista |
| Abierto con foco | `open-focus` | El de abierto más el anillo, que rodea la caja entera |

- **Sigue al botón** (`contract-photo/button/button.md`): el anillo de foco va por fuera de la caja y no la cambia, y pulsado toma los colores del otro tema. Los dos están decididos en la pregunta 168 y en la lámina 7.
- **El foco y la pulsación son iguales abierto y cerrado.** Por eso no se dibuja cada combinación: **abierto y pulsado, y abierto pulsado con foco, no tienen nodo.** Pulsado abierto es como pulsado cerrado.
- **Pulsado y foco no se confunden:** pulsado rellena la caja, y el foco la rodea por fuera.
- **No tiene estado deshabilitado:** no está dibujado.

La historia de cada estado lleva este identificador:

| Estado | Historia |
|---|---|
| Cerrado en reposo | `ClosedRest` |
| Cerrado con foco | `ClosedFocus` |
| Cerrado pulsado | `ClosedPressed` |
| Cerrado pulsado con foco | `ClosedPressedFocus` |
| Abierto en reposo | `OpenRest` |
| Abierto con foco | `OpenFocus` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Grosor del borde | `border.control` |
| La caja | Color del borde | `color.ink` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Relleno a los lados | `space.field.inline` |
| La caja | Relleno arriba y abajo | `space.row.block` |
| La caja | Fondo | Ninguno |
| La caja, cerrada | Hueco entre el título y la pista | `space.text.gap` |
| La caja, abierta | Hueco entre el título y el contenido | `space.page.gap` |
| El título | Hueco entre el texto y la flecha | `space.field.inline` |
| El título | Estilo | `subheading`, de `contract-photo/text/text.md` |
| La pista | Estilo | `body` |
| El contenido | Hueco entre bloques | `space.page.gap` |
| Un bloque | Hueco entre su título y sus párrafos, y entre párrafos | `space.text.gap` |
| Un bloque | Estilo del título y de los párrafos | `subheading` y `body` |
| La flecha | Ancho y alto | `size.pictogram` |
| La flecha | Color | `color.ink` |
| El texto | Color | `color.ink` |
| Pulsado: la caja | Fondo | `color.inverse.surface` |
| Pulsado: la caja | Color del borde | `color.inverse.ink` |
| Pulsado: el título, la pista y la flecha | Color | `color.inverse.ink` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink`, también en pulsado |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **El borde va por dentro de la caja:** no cambia su medida.
- **El anillo de foco va en `color.ink`, también en pulsado,** porque va fuera de la caja, sobre el fondo de la página. Es lo que dice la lámina 7.
- **El anillo no ocupa sitio:** no mueve lo que hay alrededor. Sobresale de la caja lo que miden su hueco y su grosor: quien la coloca deja ese sitio y no lo recorta.
- **Las esquinas del anillo** siguen a las de la caja.
- **El anillo se ve también en el modo de alto contraste del sistema.** Se hace con un contorno o con un borde, no con una sombra, y en ese modo no se cambian sus colores.
- **La flecha es `chevron.svg`.** Va girada hacia arriba abierto; en el nodo no es un giro, está dibujada ya hacia arriba. Crece con la letra: `size.pictogram` va en `rem`.
- **Los colores de pulsado son los del otro tema,** los de `color.inverse.*`, y por eso su contraste es el del tema contrario: 16,38:1 en el texto.
- **Si el título no cabe en una línea,** parte en varias y la caja crece hacia abajo. No se corta ni se encoge la letra.
- **La caja mide más de 44 px de alto,** porque su relleno ya lo da, y llega a 44 por 44 px de zona de toque.

## Con teclado y con lector de pantalla

- **Es un `<details>` con su `<summary>`,** del navegador. Llega el foco con el tabulador y se abre y se cierra con Intro y con la barra espaciadora. Lo anuncia el lector de pantalla, que dice «contraído» o «desplegado»: no lleva `aria-expanded` propio ni otra pieza que lo diga.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **El nombre del control es su título.** La pista y el contenido no lo cambian.
- **El título de los bloques de dentro es un título de sección,** como en el resto de la página.
- **La flecha está oculta al lector de pantalla,** con `aria-hidden="true"`.
- **Se abre con un toque o con el teclado,** y no depende de arrastrar.
- **El contenido cerrado no se lee ni se llega a él con el tabulador.** Lo hace el `<details>`.

## Textos

- **El título** lo pone quien lo usa. En la página del trato: «Todo lo acordado».
- **La pista** dice qué hay dentro: «La pieza, el dinero, la recogida y quién aceptó».
- **El contenido** son bloques con su título. Los de las capturas son de muestra: «La pieza», «Entrega y recogida», «El dinero» y «Las dos partes».
- **Los nombres, las bandas, la sala, las horas, los precios y las fechas de las capturas son de muestra.**
- **No hay un «Ver todo» ni un «Ocultar» escrito:** el desplegable no es un botón con verbo. Decidido en la pregunta 168, después de comparar la caja con un botón secundario («Ver todo lo acordado», «Ocultar lo acordado»): un botón promete una acción, y el lector de pantalla ya anuncia «desplegado» o «contraído».

## Requisitos propios

- La caja entera es el control: se abre con un toque en cualquier sitio de ella.
- Abierto o cerrado, se ve cuál es por la flecha, no por el color.
- El foco se ve siempre, y pulsado se distingue del foco.
- No esconde lo que compromete antes de aceptar: en la pantalla de aceptar las condiciones van a la vista, sin desplegable (pregunta 168).

## Lo que no hace

- No es un botón ni lleva verbo.
- No lleva animación: abrir y cerrar son inmediatos.
- No tiene estado al pasar el ratón.
- No tiene estado deshabilitado.
- No dibuja abierto pulsado ni abierto pulsado con foco.
- No es un grupo de desplegables: solo hay uno por vez y no se coordinan entre sí.
- No lleva pictograma que no sea la flecha.

## Registro de nodos

Los seis son tableros de la lámina «7 · El desplegable: estados» (`bc8d00ff-0fd3-8012-8009-1ca114b423bf`), en la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`. **No son un componente de Penpot, sino tableros sueltos,** y se llaman `Disclosure / <cerrado o abierto> / <estado>`: lo que los distingue es el nombre y el identificador. Son de 358 px de ancho. Los valores que devuelven son los del tema activo del archivo, el de día.

| Cerrado o abierto | Estado | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| Cerrado | `closed-rest` | `Disclosure / closed / rest` | `bc8d00ff-0fd3-8012-8009-1ca210d01e4a` | ![](captures/closed-rest.light.png) | ![](captures/closed-rest.dark.png) |
| Cerrado | `closed-focus` | `Disclosure / closed / focus` | `bc8d00ff-0fd3-8012-8009-1ca13b5b1c5d` | ![](captures/closed-focus.light.png) | ![](captures/closed-focus.dark.png) |
| Cerrado | `closed-pressed` | `Disclosure / closed / pressed` | `bc8d00ff-0fd3-8012-8009-1ca188354519` | ![](captures/closed-pressed.light.png) | ![](captures/closed-pressed.dark.png) |
| Cerrado | `closed-pressed-focus` | `Disclosure / closed / pressed-focus` | `bc8d00ff-0fd3-8012-8009-1ca211435dde` | ![](captures/closed-pressed-focus.light.png) | ![](captures/closed-pressed-focus.dark.png) |
| Abierto | `open-rest` | `Disclosure / open / rest` | `bc8d00ff-0fd3-8012-8009-1ca2116fba06` | ![](captures/open-rest.light.png) | ![](captures/open-rest.dark.png) |
| Abierto | `open-focus` | `Disclosure / open / focus` | `bc8d00ff-0fd3-8012-8009-1ca211e04f36` | ![](captures/open-focus.light.png) | ![](captures/open-focus.dark.png) |

- **El tablero con foco es la caja más el anillo,** que mide 14 px más en cada dirección: 372 por 134 px cerrado, 372 por 777 px abierto.
- **Los de la caja cerrada miden 120 px de alto,** y los de la caja abierta, 738 px con el contenido de muestra.
