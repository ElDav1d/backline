# Barra de página

Identificador: `PageBar`.

## Para qué sirve

Arriba lleva el título y la vuelta atrás. Abajo, una o dos acciones al alcance del pulgar. Son dos barras.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La barra de arriba | `PageBar` | Una columna con la vuelta atrás y el título |
| La vuelta atrás | `back link` | Una fila de alto `size.target` con el pictograma `pictograms/back.svg` y, a su lado, el nombre del sitio al que vuelve, subrayado |
| El título | `title` | El título de la página. Es el encabezado principal de la página |
| La barra de abajo | `PageBar` | Una línea encima y una fila de acciones |
| La línea | `rule` | Separa la barra del contenido |
| Las acciones | `actions` | Una columna con uno o dos botones, a todo el ancho. Son el componente de `contract-photo/button/button.md` |

## Variantes

Propiedad `part`, para la barra, y `variant`, para cada una.

| Barra | Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|---|
| Arriba | Con vuelta | `top` / `back` | La página tiene un sitio al que volver | La vuelta atrás y debajo el título |
| Arriba | Sin vuelta | `top` / `no-back` | La portada | Solo el título |
| Abajo | Una acción | `bottom` / `one-action` | Hay una sola acción | El botón principal a todo el ancho |
| Abajo | Dos acciones | `bottom` / `two-actions` | Hay dos acciones | Apiladas, cada una a todo el ancho: la principal arriba y la secundaria debajo |

- **La barra de una acción lleva el botón principal.** Cuando la pantalla no tiene acción principal, puede llevar un botón secundario: «Cambiar los horarios» en la página del trato de quien organiza (pregunta 189).

**Nunca hay más de dos acciones.**

## Estados

No tiene estados propios: no se pulsa. La vuelta atrás es un enlace y los botones son los del botón, con los estados de sus fichas. La historia de cada barra lleva este identificador:

| Barra | Con vuelta o una acción | Sin vuelta o dos acciones |
|---|---|---|
| Arriba | `TopBack` | `TopNoBack` |
| Abajo | `BottomOneAction` | `BottomTwoActions` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La barra de arriba | Relleno a los lados | `space.page.inline` |
| La barra de arriba | Relleno arriba | `space.bar.block` |
| La barra de arriba | Hueco entre la vuelta atrás y el título | `space.bar.gap` |
| La vuelta atrás | Alto | `size.target` |
| La vuelta atrás | Hueco entre el pictograma y el nombre | `space.label.gap` |
| La vuelta atrás | Pictograma, ancho y alto | `size.pictogram` |
| La vuelta atrás | Familia, tamaño y peso del nombre | `font.family.work`, `font.size.body` y `font.weight.regular` |
| La vuelta atrás | Color | `color.ink` |
| El título | Familia | `font.family.work` |
| El título | Tamaño | `font.size.heading` |
| El título | Peso | `font.weight.strong` |
| El título | Interlineado | `font.leading.heading` |
| El título | Espacio entre palabras | `font.word-spacing.strong` |
| El título | Color | `color.ink` |
| La barra de abajo | Fondo | `color.surface` |
| La línea | Grosor | `border.rule` |
| La línea | Color | `color.ink` |
| Las acciones | Relleno a los lados | `space.page.inline` |
| Las acciones | Relleno arriba y abajo | `space.bar.block` |
| Las acciones | Hueco entre las dos acciones | `space.bar.gap` |

- **La barra de arriba no se queda fija:** se va al bajar.
- **La barra de abajo se queda fija abajo,** y respeta el margen seguro de abajo del móvil.
- **El nombre de la vuelta atrás es el del sitio al que vuelve,** no la palabra «Volver». Si no cabe en una línea, se corta con puntos suspensivos y no parte en dos. El nombre entero sigue siendo el nombre accesible.
- **Dos acciones van siempre apiladas,** con la principal arriba, también cuando caben una junto a la otra. Así el orden en que se ven es el mismo en que llega el foco.
- **La barra fija no tapa nunca el elemento que tiene el foco:** la página reserva al final el alto de la barra, por ejemplo con `scroll-padding-bottom`.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **La vuelta atrás es un enlace.** Llega el foco con el tabulador y se activa con Intro. Su foco es el del enlace: `contract-photo/link/link.md`.
- **El nombre de la vuelta atrás es el del sitio al que vuelve,** entero, aunque se vea cortado.
- **El título es el `h1` de la página.**
- **Con dos acciones, el foco llega primero a la principal.** El orden en el documento es el que se ve.
- **Las acciones** son botones nativos, con lo que dice la ficha del botón.
- **El pictograma está oculto al lector de pantalla:** la vuelta atrás la dice su texto.

## Textos

- **El nombre de la vuelta atrás** es el del sitio al que vuelve: «Tus conciertos».
- **El título** dice dónde está quien lo lee: «La hoja».
- **Las acciones** son verbos, en una o dos palabras, como en el botón.
- **Los textos de las capturas son de muestra:** «La hoja», «Añadir una pieza», «Tus conciertos», «Guardar» y «Quitar».

## Requisitos propios

- Arriba lleva el título y la vuelta atrás. Abajo, una o dos acciones al alcance del pulgar.
- La barra fija no tapa nunca el elemento que tiene el foco.

## Lo que no hace

- No lleva menú ni pestañas.
- La de arriba no lleva acciones.
- No hay tres acciones.
- No pone dos acciones una al lado de la otra. En escritorio no hay barra de abajo, y allí sí van en fila: lo dice la ficha de cada pantalla.
- El pictograma de vuelta no va sin su texto.

## Registro de nodos

Componente `PageBar` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `part` y `variant`. No están en la página del README antiguo. Todos los nodos se llaman `PageBar`: lo que distingue a cada uno son esas dos propiedades.

| `part` | `variant` | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `top` | `back` | `19d0d958-8dfb-80ae-8009-189741426a76` | ![](captures/top-back.light.png) | ![](captures/top-back.dark.png) |
| `top` | `no-back` | `19d0d958-8dfb-80ae-8009-1897435f2439` | ![](captures/top-no-back.light.png) | ![](captures/top-no-back.dark.png) |
| `bottom` | `one-action` | `19d0d958-8dfb-80ae-8009-189743cad19c` | ![](captures/bottom-one-action.light.png) | ![](captures/bottom-one-action.dark.png) |
| `bottom` | `two-actions` | `19d0d958-8dfb-80ae-8009-1897448875fa` | ![](captures/bottom-two-actions.light.png) | ![](captures/bottom-two-actions.dark.png) |

- **Los nodos miden 390 px de ancho,** el de un móvil. El ancho no es del componente.
- **Los botones de los nodos son copias del componente `Button`.**
