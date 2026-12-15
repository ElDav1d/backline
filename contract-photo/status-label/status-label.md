# Etiqueta de estado

Identificador: `StatusLabel`.

## Para qué sirve

Dice en qué estado está una cosa, con una forma y una palabra. No se pulsa: no es un botón ni un enlace.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `StatusLabel` | Una fila con el pictograma y la palabra, centrados en vertical. Su ancho es el de lo que lleva más el relleno |
| El pictograma | `pictogram` | La forma del estado. Llega desde fuera |
| La palabra | `word` | Una o dos palabras. Llega desde fuera |

## Variantes

Son los tres niveles de tensión y uno más, resuelto. El nivel también llega desde fuera.

| Nivel | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Calma | `none` | No hay nada que hacer | Sin caja a la vista: el pictograma y la palabra, en tinta |
| Resuelto | `solved` | Algo que había que resolver ya lo está | Como calma, con el pictograma y la palabra en el color de calma |
| Pendiente | `pending` | Hay algo por hacer, y todavía hay tiempo | La caja con borde. El borde, el pictograma y la palabra van en el color de tensión |
| Urgente | `urgent` | Hay algo que hacer ya | La caja rellena del color de tensión, con el pictograma y la palabra en oscuro |

**La escala no depende del color:** sin caja, con borde y rellena. Resuelto y calma se distinguen por la palabra y el pictograma que llevan, no solo por el color.

**Resuelto se añadió el 15 de diciembre de 2026,** en la pregunta 142 del plan. No tiene nodo en el componente del fichero de diseño, que no deja cambiar el color en una copia: sus nodos son las etiquetas «Cubierta» y «Viaja» de las pantallas de `contract-photo/gig-sheet/gig-sheet.md`.

## Estados

No tiene estados: no se pulsa ni recibe el foco. La historia de cada nivel lleva este identificador:

| Nivel | Identificador de su historia |
|---|---|
| Calma | `None` |
| Resuelto | `Solved` |
| Pendiente | `Pending` |
| Urgente | `Urgent` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Relleno a los lados | `space.label.inline` |
| La caja | Relleno arriba y abajo | `space.label.block` |
| La caja | Hueco entre el pictograma y la palabra | `space.label.gap` |
| La caja | Radio de las esquinas | `radius.label` |
| La caja | Grosor del borde | `border.control` |
| La caja | Color del borde, en pendiente | `color.tension` |
| La caja | Color del borde, en urgente | `color.on-tension` |
| La caja | Borde, en calma | No hay: su sitio se guarda con relleno |
| La caja | Fondo, en urgente | `color.tension-fill` |
| La caja | Fondo, en calma y en pendiente | Ninguno |
| El pictograma | Ancho y alto | `size.pictogram` |
| El pictograma | Color | El de la palabra |
| La palabra | Familia | `font.family.work` |
| La palabra | Tamaño | `font.size.body` |
| La palabra | Peso | `font.weight.regular` |
| La palabra | Interlineado | `font.leading.body` |
| La palabra | Espacio entre palabras | `font.word-spacing.regular` |
| La palabra | Color, en calma | `color.ink` |
| La palabra | Color, en resuelto | `color.calm` |
| La palabra | Color, en pendiente | `color.tension` |
| La palabra | Color, en urgente | `color.on-tension` |

- **El borde ocupa su sitio en los tres niveles,** también en calma, donde no hay borde. Así los tres miden lo mismo, y una lista no se mueve cuando cambia la tensión de una fila.
- **En calma el sitio del borde se guarda con relleno,** no con un borde transparente: en el modo de alto contraste del sistema un borde transparente se ve.
- **El radio es fijo.** Con la palabra en una línea y la letra a su tamaño, los extremos quedan redondos. Con la letra más grande, o en dos líneas, la caja crece y sus esquinas siguen midiendo `radius.label`.
- **El pictograma crece con la letra:** `size.pictogram` va en `rem`. El relleno, el hueco, el borde y el radio van en `px` y no crecen.
- **El pictograma toma el color de la palabra.** Los ficheros lo pintan con `currentColor`.
- **De día, el relleno de tensión no llega a 3:1 contra el fondo.** Por eso urgente lleva el borde en `color.on-tension`. De noche ese borde no se ve, y no hace falta.
- **En el modo de alto contraste del sistema el relleno desaparece,** y urgente se ve como pendiente: una caja con borde. Los distinguen la palabra y el texto que acompaña. En ese modo no se cambian los colores.
- **Dentro de una fila pulsada, la etiqueta no cambia nada por su cuenta.** La fila da otro valor a los tokens de color que la etiqueta ya usa. Está en la ficha de la fila de lista.

## Los pictogramas

Son trazos de 2 px en una rejilla de 20 px. El visto, el aspa y la raya van a 2,5 px. El visto en círculo es macizo, y las ruedas de la furgoneta también: son las únicas excepciones al trazo.

| Pictograma | Fichero | Identificador del nodo |
|---|---|---|
| Visto | `pictograms/check.svg` | `2528b384-b0d2-8000-8009-17701a6ccf6e` |
| Furgoneta | `pictograms/van.svg` | `2528b384-b0d2-8000-8009-17701aa46c9b` |
| Megáfono | `pictograms/megaphone.svg` | `2528b384-b0d2-8000-8009-17701ae47243` |
| Reloj | `pictograms/clock.svg` | `2528b384-b0d2-8000-8009-17701b19a64e` |
| Visto en círculo | `pictograms/check-disc.svg` | `2528b384-b0d2-8000-8009-17701b4e0145` |
| Aspa | `pictograms/cross.svg` | `2528b384-b0d2-8000-8009-17701b9926b9` |
| Raya | `pictograms/dash.svg` | `2528b384-b0d2-8000-8009-17701bcae546` |

- **La etiqueta no elige el pictograma.** Cuál lleva cada estado del producto lo decide el recorrido que la usa, y está en `docs/discovery/05-plan.md`, en la pregunta 121.
- **El pictograma llega ya pintado, no como un nombre:** la etiqueta no conoce la lista.
- **No se encoge** cuando la palabra parte en dos líneas.
- **Un pictograma no va nunca sin su palabra.**

## Con teclado y con lector de pantalla

- **Es texto.** No recibe el foco y no se activa.
- **Lo que se anuncia es la palabra.** El pictograma está oculto al lector de pantalla, con `aria-hidden="true"`.
- **No lleva `role="status"`.** No es un mensaje: cuando cambia, no se anuncia sola.
- **La tensión no se anuncia.** La dice el texto que la acompaña.

## Textos

- **La palabra** la pone quien usa la etiqueta: una o dos palabras, con mayúscula inicial.
- **La tensión nunca va sola.** Junto a una etiqueta pendiente o urgente hay siempre un texto a la vista que dice por qué, como el plazo. Lo pone quien usa la etiqueta.
- **Las palabras de las capturas son de muestra.**

## Requisitos propios

- Cada estado se distingue por su palabra y por su forma. El color solo refuerza.
- La palabra, la forma y la tensión le llegan desde fuera.
- Las formas llegan a un contraste de 3:1.

## Lo que no hace

- No se pulsa ni lleva a ningún sitio.
- No va sin pictograma ni sin palabra.
- No lleva rojo ni verde.
- No tiene tamaños: hay uno.
- No tiene un cuarto nivel de tensión.
- No se anima ni parpadea.

## Registro de nodos

Componente `StatusLabel` del archivo de Penpot que dice `contract-photo/README.md`, con la propiedad `tension`. Todos los nodos se llaman `StatusLabel`: lo que distingue a cada uno es esa propiedad.

| `tension` | Palabra de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `none` | «Cubierta» | `2528b384-b0d2-8000-8009-176f8d1483c8` | ![](captures/none.light.png) | ![](captures/none.dark.png) |
| `pending` | «Se busca» | `2528b384-b0d2-8000-8009-176f8d7b1719` | ![](captures/pending.light.png) | ![](captures/pending.dark.png) |
| `urgent` | «Cancelado» | `2528b384-b0d2-8000-8009-176f8dde68ff` | ![](captures/urgent.light.png) | ![](captures/urgent.dark.png) |

| Muestra | Nombre del nodo | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| A 320 px de ancho | `A 320 px de ancho` | `2528b384-b0d2-8000-8009-1779b2e009ba` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |
| Con el texto al 200 %, a 390 px de ancho | `Con el texto al 200 %, a 390 px` | `2528b384-b0d2-8000-8009-1779b36e9725` | ![](captures/sample-200.light.png) | ![](captures/sample-200.dark.png) |

- **La muestra a 320 px es contrato:** lleva los tres componentes, con sus tokens.
- **La muestra al 200 % es una ilustración.** El tamaño de la letra y el del pictograma están puestos a mano, al doble. No se mide nada en ella.
- **El marco de las dos muestras no es diseño:** dibuja el borde de la pantalla.
- **En los nodos, el borde va por fuera de la caja y no cuenta en su medida.** La caja mide 33 px de alto, y con el borde, 37.
- **En el nodo de calma no hay borde.** El sitio que ocupa solo está en esta ficha.
- **En los nodos, el pictograma mide 20 px fijos.** Que crezca con la letra solo está en esta ficha y en la muestra al 200 %.
