# Enlace

Identificador: `Link`.

## Para qué sirve

Lleva a otra página. Para lanzar una acción en la pantalla donde está se usa el botón.

**Todo lo que acaba en una acción es un botón,** aunque antes pase por una pantalla de confirmar: «Cancelar el trato», «No puedo llevarla» o «Cerrar el «se busca» sin elegir» son botones secundarios, no enlaces. Decidido por David el 17 de diciembre, en la pregunta 184. El enlace es solo para ir a otra página que no confirma ni lanza nada.

Esta ficha es la del enlace suelto, en su propia línea. El enlace dentro de una frase no está diseñado: este componente no se usa ahí. Si una pantalla lo necesita, falta en la foto y se dice en el ticket.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `Link` | Una fila con el rótulo centrado en los dos ejes. Su ancho es el del rótulo más el relleno |
| El rótulo | `label` | Una línea de texto, subrayada |
| El anillo de foco | `focus ring` | Un marco por fuera de la caja. Aparece con el foco del teclado |

## Estados

No tiene variantes.

| Estado | Identificador | Qué lo distingue | Identificador de su historia |
|---|---|---|---|
| Reposo | `rest` | Nada: es la forma de partida | `Rest` |
| Foco | `focus` | El anillo de foco, por fuera | `Focus` |
| Pulsado | `pressed` | La caja se rellena de tinta y el rótulo pasa al color del fondo | `Pressed` |
| Pulsado con foco | `pressed-focus` | El de pulsado más el anillo de foco | `PressedFocus` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Alto mínimo | `size.target` |
| La caja | Ancho mínimo | `size.target` |
| La caja | Relleno a los lados | `space.link.inline` |
| La caja | Relleno arriba y abajo | `space.control.block` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Fondo, en pulsado, con foco o sin él | `color.ink` |
| La caja | Fondo, en reposo y en foco | Ninguno |
| El rótulo | Familia | `font.family.work` |
| El rótulo | Tamaño | `font.size.body` |
| El rótulo | Peso | `font.weight.regular` |
| El rótulo | Interlineado | `font.leading.body` |
| El rótulo | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo | Color, en reposo y en foco | `color.ink` |
| El rótulo | Color, en pulsado, con foco o sin él | `color.surface` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **El subrayado es el de la letra,** con su grosor y su posición. No tiene token.
- **La caja no tiene borde.** Solo se ve en pulsado, por el relleno, y en foco, por el anillo.
- **El anillo de foco no ocupa sitio:** no mueve lo que hay alrededor. Sus esquinas siguen a las de la caja. Sobresale de la caja lo que miden su hueco y su grosor: quien coloca el enlace deja ese sitio y no lo recorta.
- **El anillo se ve también en el modo de alto contraste del sistema.** Se hace con un contorno, no con una sombra, y en ese modo no se cambia su color.
- **El foco se suma al pulsado.** El anillo se dibuja siempre que el enlace tiene el foco del teclado. Esa combinación es el estado `pressed-focus`.
- **Si el rótulo no cabe en una línea,** parte en varias y la caja crece hacia abajo.

## Con teclado y con lector de pantalla

- **Es un enlace nativo.** Llega el foco con el tabulador, y se activa con Intro.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **Su nombre es su rótulo,** y dice adónde lleva. No vale «aquí» ni «más».

## Textos

- **El rótulo** lo pone quien usa el enlace: adónde lleva, en pocas palabras.
- **El texto de las capturas es de muestra.**

## Requisitos propios

- El enlace se distingue del texto por algo más que el color: está subrayado en todos sus estados.

## Lo que no hace

- No tiene estado de visitado.
- No tiene estado al pasar el ratón.
- No tiene estado deshabilitado ni de espera. Si no se puede ir a un sitio, el enlace no está.
- No lleva pictograma.
- No hace transiciones: los cambios de estado son inmediatos.
- No lanza una acción: eso es el botón. Tampoco la lanza si pasa antes por una pantalla de confirmar (pregunta 184).

## Registro de nodos

Componente `Link` del archivo de Penpot que dice `contract-photo/README.md`, con la propiedad `state`. Todos los nodos se llaman `Link`: lo que distingue a cada uno es esa propiedad.

| `state` | Identificador del nodo | De día | De noche |
|---|---|---|---|
| `rest` | `ca632bcd-c996-8084-8009-14511c20126e` | ![](captures/rest.light.png) | ![](captures/rest.dark.png) |
| `focus` | `ca632bcd-c996-8084-8009-14511d05a771` | ![](captures/focus.light.png) | ![](captures/focus.dark.png) |
| `pressed` | `ca632bcd-c996-8084-8009-14511db1a858` | ![](captures/pressed.light.png) | ![](captures/pressed.dark.png) |
| `pressed-focus` | `ca632bcd-c996-8084-8009-1479a32a7d9f` | ![](captures/pressed-focus.light.png) | ![](captures/pressed-focus.dark.png) |
