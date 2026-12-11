# Botón

Identificador: `Button`.

## Para qué sirve

Lanza una acción en la pantalla donde está: guardar, enviar, confirmar. Para ir a otra página se usa el enlace.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `Button` | Una fila con el rótulo centrado en los dos ejes. Su ancho es el del rótulo más el relleno |
| El rótulo | `label` | Una línea de texto |
| El anillo de foco | `focus ring` | Un marco por fuera de la caja. Aparece con el foco del teclado |
| El marco de pulsado | `pressed frame` | Un marco por dentro de la caja. Solo en pulsado y en esperando |

## Variantes

| Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Principal | `primary` | La acción principal de la pantalla | Rellena de tinta, con el rótulo del color del fondo |
| Secundaria | `secondary` | Cualquier otra acción | Sin relleno, con el borde y el rótulo de tinta |

## Estados

Cada estado se distingue por una forma o una palabra, no por el color.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Reposo | `rest` | Nada: es la forma de partida |
| Foco | `focus` | El anillo de foco, por fuera |
| Pulsado | `pressed` | El marco de pulsado, por dentro |
| Deshabilitado | `disabled` | El borde es discontinuo y no hay relleno. El rótulo va en tinta, a contraste completo. Las dos variantes se ven igual |
| Esperando | `waiting` | Sigue con el marco de pulsado, y el rótulo pasa a ser el texto de espera |

**El foco se suma a los demás estados.** El anillo se dibuja siempre que el botón tiene el foco del teclado, también en pulsado, en deshabilitado y en esperando. El estado `focus` es el de reposo más el anillo. Esas combinaciones no tienen captura: el anillo se pone encima sin cambiar nada más.

La historia de cada estado lleva este identificador:

| Estado | Principal | Secundaria |
|---|---|---|
| Reposo | `PrimaryRest` | `SecondaryRest` |
| Foco | `PrimaryFocus` | `SecondaryFocus` |
| Pulsado | `PrimaryPressed` | `SecondaryPressed` |
| Deshabilitado | `PrimaryDisabled` | `SecondaryDisabled` |
| Esperando | `PrimaryWaiting` | `SecondaryWaiting` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Alto mínimo | `size.control` |
| La caja | Ancho mínimo | `size.target` |
| La caja | Relleno a los lados | `space.control.inline` |
| La caja | Relleno arriba y abajo | `space.control.block` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Grosor del borde | `border.control` |
| La caja | Color del borde | `color.ink` |
| La caja | Fondo, en la principal | `color.ink` |
| La caja | Fondo, en la secundaria y en deshabilitado | Ninguno |
| El rótulo | Familia | `font.family.work` |
| El rótulo | Tamaño | `font.size.body` |
| El rótulo | Peso | `font.weight.strong` |
| El rótulo | Interlineado | `font.leading.body` |
| El rótulo | Espacio entre palabras | `font.word-spacing.strong` |
| El rótulo | Color, en la principal | `color.surface` |
| El rótulo | Color, en la secundaria y en deshabilitado | `color.ink` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |
| El marco de pulsado | Grosor | `border.control` |
| El marco de pulsado | Color | El del rótulo |
| El marco de pulsado | Hueco hasta el borde de la caja, por dentro | `space.control.inset` |

- **El borde está siempre,** también en la principal, donde no se ve porque es del color del relleno. Así las dos variantes miden lo mismo.
- **En deshabilitado el borde es discontinuo,** con el mismo grosor y el mismo color.
- **El anillo de foco no ocupa sitio:** no mueve lo que hay alrededor. Sobresale de la caja lo que miden su hueco y su grosor: quien coloca el botón deja ese sitio y no lo recorta.
- **Las esquinas del anillo de foco** siguen a las de la caja. Las del marco de pulsado son rectas.
- **El hueco del marco de pulsado** se mide desde la cara interior del borde de la caja.
- **El anillo y el marco se ven también en el modo de alto contraste del sistema.** Se hacen con un contorno o con un borde, no con una sombra, y en ese modo no se cambian sus colores.
- **Si el rótulo no cabe en una línea,** parte en varias y la caja crece hacia abajo. No se corta ni se encoge la letra.

## Con teclado y con lector de pantalla

- **Es un botón nativo.** Llega el foco con el tabulador, y se activa con Intro y con la barra espaciadora.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **Su nombre es su rótulo.** No hay botón sin texto.
- **Deshabilitado,** sigue recibiendo el foco y se anuncia como no disponible: lleva `aria-disabled="true"`, y nunca el atributo `disabled`, que lo sacaría del recorrido del tabulador. Al activarlo no pasa nada, y tampoco envía un formulario.
- **El porqué de un botón deshabilitado** no lo dice el botón. Lo dice un texto junto a él, enlazado con `aria-describedby`.
- **Esperando,** conserva el foco y no se puede activar otra vez: lleva también `aria-disabled="true"`.
- **El texto de espera lo anuncia una región de estado,** con `role="status"`, que va junto al botón, fuera de él, y no se ve. Cambiar el rótulo de un botón que tiene el foco no basta: un lector de pantalla puede no decirlo.

## Textos

- **El rótulo** lo pone quien usa el botón. Es un verbo, en una o dos palabras: «Guardar».
- **El texto de espera** también lo pone quien usa el botón. Es el mismo verbo en gerundio, con puntos suspensivos: «Guardando…».
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- El botón tiene sus estados: reposo, foco, pulsado, deshabilitado y esperando.
- Ningún estado usa el color de tensión.

## Lo que no hace

- No lleva pictograma.
- No tiene estado al pasar el ratón.
- No tiene tamaños: hay uno.
- No se anima ni hace transiciones: los cambios de estado son inmediatos. Esperando no gira ni parpadea.
- No lleva a otra página: eso es el enlace.
- No tiene una variante de tensión ni una destructiva.

## Registro de nodos

Componente `Button` del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `variant` y `state`. Todos los nodos se llaman `Button`: lo que distingue a cada uno son esas dos propiedades.

| `variant` | `state` | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `primary` | `rest` | `ca632bcd-c996-8084-8009-1450a0fded10` | ![](captures/primary-rest.light.png) | ![](captures/primary-rest.dark.png) |
| `primary` | `focus` | `ca632bcd-c996-8084-8009-1450a2423492` | ![](captures/primary-focus.light.png) | ![](captures/primary-focus.dark.png) |
| `primary` | `pressed` | `ca632bcd-c996-8084-8009-1450a33eb478` | ![](captures/primary-pressed.light.png) | ![](captures/primary-pressed.dark.png) |
| `primary` | `disabled` | `ca632bcd-c996-8084-8009-1450a459a5f5` | ![](captures/primary-disabled.light.png) | ![](captures/primary-disabled.dark.png) |
| `primary` | `waiting` | `ca632bcd-c996-8084-8009-1450a53729db` | ![](captures/primary-waiting.light.png) | ![](captures/primary-waiting.dark.png) |
| `secondary` | `rest` | `ca632bcd-c996-8084-8009-1450a608e0e9` | ![](captures/secondary-rest.light.png) | ![](captures/secondary-rest.dark.png) |
| `secondary` | `focus` | `ca632bcd-c996-8084-8009-1450a6f0dacc` | ![](captures/secondary-focus.light.png) | ![](captures/secondary-focus.dark.png) |
| `secondary` | `pressed` | `ca632bcd-c996-8084-8009-1450a7e47b48` | ![](captures/secondary-pressed.light.png) | ![](captures/secondary-pressed.dark.png) |
| `secondary` | `disabled` | `ca632bcd-c996-8084-8009-1450a8c91c52` | ![](captures/secondary-disabled.light.png) | ![](captures/secondary-disabled.dark.png) |
| `secondary` | `waiting` | `ca632bcd-c996-8084-8009-1450a9b2bb0d` | ![](captures/secondary-waiting.light.png) | ![](captures/secondary-waiting.dark.png) |
