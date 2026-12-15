# Fila de lista

Identificador: `ListRow`.

## Para qué sirve

Es una cosa de una lista: su título, un dato, su estado y, si la tiene, una acción. Puede llevar a otra página.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `ListRow` | Una columna con las líneas de la fila. Ocupa el ancho de la lista |
| La primera línea | `line 1` | El título y, si la fila lleva a otro sitio, la flecha |
| El título | `title` | Qué es la cosa. Llega desde fuera |
| La flecha | `chevron` | El pictograma `pictograms/chevron.svg`, a la derecha. Dice que la fila lleva a otro sitio |
| La segunda línea | `line 2` | El dato, a la izquierda, y la etiqueta, a la derecha |
| El dato | `datum` | Lo que más importa saber de la cosa. Llega desde fuera |
| La etiqueta | `StatusLabel` | El componente de la etiqueta de estado. Llega desde fuera. En la fila con enlace es opcional |
| La línea de la etiqueta | `line 3` | Solo cuando el dato y la etiqueta no caben juntos: la etiqueta baja aquí, a la derecha |
| La línea de acción | `action` | El componente del botón, en su variante secundaria, a la derecha |
| La línea de abajo | El borde inferior de la caja | Separa la fila de la siguiente |
| El anillo de foco | `focus ring` | Un marco por dentro de la caja. Aparece con el foco del teclado |

## Variantes

| Variante | Identificador | Cuándo se usa | Qué lleva |
|---|---|---|---|
| Con enlace | `link` | La fila lleva a otra página | El título, la flecha, el dato y, si la cosa tiene estado, la etiqueta. Se pulsa entera |
| Sin enlace | `plain` | La fila solo informa | El título, el dato y la etiqueta. No se pulsa |
| Con acción | `action` | Hay algo que hacer con la cosa sin salir de la lista | El título, el dato y el botón. Solo se pulsa el botón |

**Una fila lleva a otro sitio o lleva una acción, nunca las dos.** Así un toque que falla junto al botón no cambia de página.

## Estados

Solo la fila con enlace tiene estados propios. En la fila con acción, los estados son los del botón, y están en su ficha.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Reposo | `rest` | Nada: es la forma de partida |
| Foco | `focus` | El anillo de foco, por dentro |
| Pulsada | `pressed` | La fila entera pasa a los colores del otro tema, con lo que lleva dentro |
| Pulsada con foco | `pressed-focus` | La de pulsada más el anillo de foco |

La historia de cada estado lleva este identificador:

| Estado | Con enlace | Sin enlace | Con acción |
|---|---|---|---|
| Reposo | `LinkRest` | `PlainRest` | `ActionRest` |
| Foco | `LinkFocus` | No tiene | No tiene |
| Pulsada | `LinkPressed` | No tiene | No tiene |
| Pulsada con foco | `LinkPressedFocus` | No tiene | No tiene |
| Reposo, sin etiqueta | `LinkNoLabelRest` | No tiene | No tiene |

**Sin etiqueta, la fila con enlace es la misma:** el dato ocupa la segunda línea entera, y el foco y pulsada no cambian. Es para una cosa que no tiene estado, como una respuesta a un «se busca». Decidido en la pregunta 154 del plan.

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Relleno a los lados | `space.row.inline` |
| La caja | Relleno arriba y abajo | `space.row.block` |
| La caja | Hueco entre una línea y la siguiente | `space.row.gap` |
| La caja | Fondo, en reposo y en foco | Ninguno |
| La caja | Fondo, en pulsada, con foco o sin él | `color.surface`, con el valor que le da la fila pulsada |
| La línea de abajo | Grosor | `border.rule` |
| La línea de abajo | Color | `color.ink` |
| La primera y la segunda línea | Hueco mínimo entre lo que va a la izquierda y lo que va a la derecha | `space.row.column` |
| El título | Familia | `font.family.work` |
| El título | Tamaño | `font.size.body` |
| El título | Peso | `font.weight.strong` |
| El título | Interlineado | `font.leading.body` |
| El título | Espacio entre palabras | `font.word-spacing.strong` |
| El título | Color | `color.ink` |
| El dato | Familia | `font.family.work` |
| El dato | Tamaño | `font.size.body` |
| El dato | Peso | `font.weight.regular` |
| El dato | Interlineado | `font.leading.body` |
| El dato | Espacio entre palabras | `font.word-spacing.regular` |
| El dato | Color | `color.ink` |
| La flecha | Ancho y alto | `size.pictogram` |
| La flecha | Color | `color.ink` |
| La línea de acción | Margen por arriba, que se suma al hueco entre líneas | `space.row.action` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta el borde de la caja, por dentro | `space.control.inset` |
| El anillo de foco | Radio de las esquinas | `radius.control` |

- **La etiqueta va en la línea del dato si caben los dos,** con el hueco mínimo entre ellos. Si no caben, baja a una línea propia, a la derecha, y el dato ocupa todo el ancho.
- **El título y el dato parten en las líneas que necesiten** y la fila crece hacia abajo. Nada se corta.
- **La flecha se queda arriba a la derecha,** centrada en el alto de la primera línea del título.
- **La línea de abajo la llevan todas las filas,** también la última.
- **El anillo de foco no toca la línea de abajo.** Su hueco se mide, por abajo, desde la cara interior de esa línea.
- **El anillo va por dentro porque la fila toca a sus vecinas.** Lo que está suelto, como el botón, lo lleva por fuera.
- **La flecha crece con la letra:** `size.pictogram` va en `rem`.
- **La fila pulsada solo dura lo que dura el toque.** No se queda así mientras carga la página siguiente.
- **La zona de toque de la fila con enlace es la fila entera.**
- **El enlace de la fila no es el componente del enlace:** el título no va subrayado ni lleva su caja. Que la fila lleva a otro sitio lo dice la flecha.
- **El anillo se hace con un contorno o con un borde,** no con una sombra.

## La fila pulsada

Es la fila con los colores del otro tema: de día se ve como de noche, y al revés. Es el `:active` del enlace, llevado a la fila entera. No es una propiedad.

- **La fila da otro valor a tres tokens,** para sí misma y para todo lo que lleva dentro:

| Token | Valor en la fila pulsada |
|---|---|
| `color.surface` | El de `color.inverse.surface` |
| `color.ink` | El de `color.inverse.ink` |
| `color.tension` | El de `color.inverse.tension` |
| `color.calm` | El de `color.inverse.calm` |

- **La etiqueta no se entera.** Sigue usando sus tokens de siempre, y toma los valores nuevos.
- **Los otros tres colores no cambian:** `color.tension-fill`, `color.on-tension` y `color.disabled` valen lo mismo en los dos temas.
- **El anillo de la fila pulsada con foco va en `color.ink`, con el valor nuevo.** No en la tinta del tema activo.
- **La línea de abajo toma también el valor nuevo.**
- **Los contrastes son los del otro tema,** y están medidos en `contract-photo/README.md`.
- **En el modo de alto contraste del sistema el fondo desaparece,** y con él la inversión. La fila pulsada lleva además un contorno transparente, que solo se ve en ese modo. Mide `border.control`, va pegado al borde de la caja, por dentro, y no usa la misma propiedad que el anillo: en pulsada con foco se ven los dos.

## Con teclado y con lector de pantalla

- **La lista es un `ul`, y cada fila, un `li`.** El `ul` lo pone quien usa la fila.
- **El título no es un encabezado.**
- **Con enlace, el enlace es el título,** y su zona de toque se estira a toda la fila con un pseudoelemento. Así el nombre del enlace es el título, y el dato y la etiqueta se leen después, como texto.
- **Con enlace, llega el foco con el tabulador y se activa con Intro.** El anillo rodea la fila entera, y solo sale con el foco del teclado.
- **Con acción, el único control es el botón.** Lleva `aria-describedby` al título de su fila: varios botones con el mismo rótulo se distinguen por el título.
- **Sin enlace, la fila no recibe el foco.**
- **La flecha está oculta al lector de pantalla,** con `aria-hidden="true"`.

## Textos

- **El título, el dato y el rótulo del botón** los pone quien usa la fila.
- **Si la etiqueta lleva tensión, el dato dice por qué,** como el plazo.
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- Admite un título, un dato secundario, una etiqueta de estado y una acción.
- La fila entera se puede pulsar cuando lleva a otro sitio.

## Lo que no hace

- No lleva a otro sitio y lleva una acción a la vez.
- No lleva más de una acción, ni un botón principal.
- No lleva etiqueta cuando lleva acción: no está diseñada.
- No va sin dato: no está diseñada.
- No va sin etiqueta en la variante sin enlace: no está diseñada.
- No tiene estado al pasar el ratón, ni deshabilitado, ni seleccionado.
- No se arrastra ni se desliza.
- No lleva imagen.
- No se anima ni hace transiciones: los cambios de estado son inmediatos.

Si una pantalla necesita algo de esto, falta en la foto y se dice en el ticket.

## Registro de nodos

Componente `ListRow` del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `kind` y `state`. Todos los nodos se llaman `ListRow`: lo que distingue a cada uno son esas dos propiedades. El de la fila sin etiqueta no está dentro del componente: es el tablero `ListRow / link / rest / sin etiqueta` de la página de la sesión de diseño 5, `03a46d67-49b0-8045-8009-19a89d5d1e3a`.

| `kind` | `state` | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `link` | `rest` | `2528b384-b0d2-8000-8009-1771fbad382c` | ![](captures/link-rest.light.png) | ![](captures/link-rest.dark.png) |
| `link` | `focus` | `2528b384-b0d2-8000-8009-1771ff7cb64c` | ![](captures/link-focus.light.png) | ![](captures/link-focus.dark.png) |
| `link` | `pressed` | `2528b384-b0d2-8000-8009-177263716d0b` | ![](captures/link-pressed.light.png) | ![](captures/link-pressed.dark.png) |
| `link` | `pressed-focus` | `2528b384-b0d2-8000-8009-177266952a9b` | ![](captures/link-pressed-focus.light.png) | ![](captures/link-pressed-focus.dark.png) |
| `link`, sin etiqueta | `rest` | `1a083b3a-2ed7-8051-8009-1a0274409028` | ![](captures/link-no-label-rest.light.png) | ![](captures/link-no-label-rest.dark.png) |
| `plain` | `rest` | `2528b384-b0d2-8000-8009-1773ad9eca2b` | ![](captures/plain-rest.light.png) | ![](captures/plain-rest.dark.png) |
| `action` | `rest` | `2528b384-b0d2-8000-8009-1773a90a76f0` | ![](captures/action-rest.light.png) | ![](captures/action-rest.dark.png) |

| Muestra | Nombre del nodo | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| A 320 px de ancho | `A 320 px de ancho` | `2528b384-b0d2-8000-8009-177b72d7cb48` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |
| Con el texto al 200 %, a 390 px de ancho | `Con el texto al 200 %, a 390 px` | `6551c97f-209c-8069-8009-182e0f9e0164` | ![](captures/sample-200.light.png) | ![](captures/sample-200.dark.png) |
| Pulsada, con cada nivel de tensión | `Pulsada, con cada tensión` | `473e53d6-8986-808b-8009-181db673fe6c` | ![](captures/sample-pressed.light.png) | ![](captures/sample-pressed.dark.png) |

- **Los nodos miden 358 px de ancho,** el de la lista en un móvil de 390 px. El ancho no es del componente.
- **La muestra a 320 px y la de la fila pulsada son contrato:** sus filas llevan sus tokens. En la de 320 px, la segunda fila enseña la etiqueta en su línea propia.
- **La muestra al 200 % es una ilustración.** El tamaño de la letra y el de los pictogramas están puestos a mano, al doble. No se mide nada en ella.
- **El marco de las muestras no es diseño:** dibuja el borde de la pantalla.
- **En los nodos, la segunda línea mide 37 px de alto:** los 33 de la etiqueta más su borde, que Penpot pinta por fuera y no cuenta.
- **En los nodos de la fila pulsada, los colores están enlazados a los tokens `color.inverse.*`.** Penpot no puede dar otro valor a un token dentro de un nodo.
- **En los nodos, la flecha lleva un margen de 2,5 px por arriba,** que la centra en la primera línea, y mide 20 px fijos.
- **El contorno de respaldo de la fila pulsada no está en los nodos.** Solo está en esta ficha.
- **El nodo suelto de la flecha** es `2528b384-b0d2-8000-8009-17701c0542d5`.
