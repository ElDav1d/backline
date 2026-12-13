# Dato con su rótulo

Identificador: `Datum`.

## Para qué sirve

Enseña en grande un dato que hay que encontrar de un vistazo: una hora, una dirección o un teléfono. Encima lleva un rótulo que dice qué es.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `Datum` | Una columna con el rótulo, el dato y, si lo tiene, el enlace. Ocupa el ancho de la columna |
| El rótulo | `label` | Qué es el dato. Llega desde fuera |
| El dato | `value` | La hora, la dirección o el teléfono. Llega desde fuera |
| El enlace | `Link` | El componente del enlace, debajo del dato. Solo en la variante con enlace |

## Variantes

| Variante | Identificador | Cuándo se usa | Qué lleva |
|---|---|---|---|
| Sin enlace | `plain` | El dato solo se lee, como una hora | El rótulo y el dato |
| Con enlace | `link` | Con el dato se hace algo: llamar a un teléfono o abrir una dirección en un mapa | El rótulo, el dato y, debajo, un enlace con su verbo |

## Estados

No tiene estados propios. Los del enlace están en su ficha. La historia de cada variante lleva este identificador:

| Variante | Identificador de su historia |
|---|---|
| Sin enlace | `Plain` |
| Con enlace | `Link` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Hueco entre una parte y la siguiente | `space.datum.gap` |
| El rótulo | Familia | `font.family.work` |
| El rótulo | Tamaño | `font.size.body` |
| El rótulo | Peso | `font.weight.regular` |
| El rótulo | Interlineado | `font.leading.body` |
| El rótulo | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo | Color | `color.ink` |
| El dato | Familia | `font.family.work` |
| El dato | Tamaño | `font.size.heading` |
| El dato | Peso | `font.weight.strong` |
| El dato | Interlineado | `font.leading.heading` |
| El dato | Espacio entre palabras | `font.word-spacing.strong` |
| El dato | Color | `color.ink` |
| El enlace | Margen por arriba, que se suma al hueco | `space.datum.link` |

- **El dato mide lo mismo sea una hora, una dirección o un teléfono.** No hay un tamaño mayor para la hora.
- **El rótulo no es más pequeño que el texto.** Nada se escribe por debajo de `font.size.body`.
- **El dato parte en las líneas que necesite.**
- **El dato no se pulsa.** Se puede seleccionar y copiar, como cualquier texto.
- **La caja del enlace empieza en el borde izquierdo del dato.** Su rótulo queda más adentro, lo que mide el relleno del enlace.
- **Las cifras son de ancho fijo,** como en todo el texto. Está en la ficha del texto.
- **Un teléfono se escribe en grupos, separados por espacios normales.** Así puede partir entre dos grupos cuando no cabe. Con el texto al 200 % puede no caber en una línea.
- **El dato llega ya montado, no como un texto:** una dirección trae sus `br`, y una hora puede venir en un `time`.

## Con teclado y con lector de pantalla

- **El rótulo es un `dt` y el dato, un `dd`,** agrupados en un `div`. El `dl` lo pone quien usa el componente, alrededor de uno o de varios.
- **Dentro de ese `dl` solo van datos:** no se mezclan con un `dt` y un `dd` sueltos.
- **La historia envuelve el componente en un `dl`.** Sin él, la comprobación de accesibilidad falla.
- **El dato no es un encabezado,** aunque mida lo mismo que el título de página.
- **El enlace va dentro del `dd`,** después del dato.
- **El nombre del enlace es su verbo.** Lleva `aria-describedby` al rótulo de su dato: varios enlaces con el mismo verbo se distinguen por el rótulo.
- **Es un enlace aunque su rótulo sea un verbo:** lleva fuera de la página, al teléfono o al mapa. Se abre como cualquier enlace, en la misma pestaña.
- **Adónde lleva el enlace** lo escribe quien usa el componente. El de un teléfono es `tel:` y el número con su prefijo internacional, sin espacios. Lo que se ve es el número en grupos.
- **El foco solo llega al enlace.** Sus teclas y su anillo son los del enlace.

## Textos

- **El rótulo** lo pone quien usa el componente: qué es el dato, en pocas palabras.
- **El rótulo del enlace** es un verbo, con su complemento si hace falta: «Llamar», «Abrir en el mapa».
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- Enseña en grande una hora, una dirección o un teléfono.
- Un teléfono se puede llamar con un toque, y una dirección se puede abrir en un mapa.

## Lo que no hace

- El dato no es un enlace ni se pulsa.
- No lleva más de un enlace.
- No lleva pictograma.
- No lleva el color de tensión.
- No copia el dato al portapapeles.
- No tiene tamaños: hay uno.

Si una pantalla necesita algo de esto, falta en la foto y se dice en el ticket.

## Registro de nodos

Componente `Datum` del archivo de Penpot que dice `contract-photo/README.md`, con la propiedad `kind`. Todos los nodos se llaman `Datum`: lo que distingue a cada uno es esa propiedad.

| `kind` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `plain` | «Prueba de sonido», «17:00» | `2528b384-b0d2-8000-8009-1771694d77dc` | ![](captures/plain.light.png) | ![](captures/plain.dark.png) |
| `link` | «Dirección de la sala», «Calle Mayor, 12, 01004 Vitoria-Gasteiz», «Abrir en el mapa» | `2528b384-b0d2-8000-8009-17716a75c995` | ![](captures/link.light.png) | ![](captures/link.dark.png) |

| Muestra | Nombre del nodo | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| A 320 px de ancho | `A 320 px de ancho` | `2528b384-b0d2-8000-8009-177a440c462a` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |
| Con el texto al 200 %, a 390 px de ancho | `Con el texto al 200 %, a 390 px` | `2528b384-b0d2-8000-8009-177aa564064c` | ![](captures/sample-200.light.png) | ![](captures/sample-200.dark.png) |

- **Los nodos miden 358 px de ancho,** el de la columna en un móvil de 390 px. El ancho no es del componente.
- **La muestra a 320 px es contrato:** lleva los componentes, con sus tokens. La tercera es la variante con enlace con un teléfono.
- **La muestra al 200 % es una ilustración.** Los tamaños de letra están puestos a mano, al doble. No se mide nada en ella.
- **El marco de las dos muestras no es diseño:** dibuja el borde de la pantalla. El hueco entre un dato y el siguiente tampoco es del componente: en las muestras es el de la página.
- **En los nodos, el interlineado y el espacio entre palabras son valores fijos,** iguales a los de sus tokens. Penpot no los enlaza.
- **Penpot no pinta las cifras de ancho fijo.**
