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
| El marco de pulsado | `pressed frame` | Un marco por dentro de la caja. Solo en pulsado y en esperando, con foco o sin él |

## Variantes

| Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Principal | `primary` | La acción principal de la pantalla | Rellena de tinta, con el rótulo del color del fondo |
| Secundaria | `secondary` | Cualquier otra acción | En reposo, sin relleno, con el borde y el rótulo de tinta |
| De peligro | `danger` | Confirmar algo que no se puede deshacer, en su propia pantalla | Rellena del color de peligro |

Las reglas de la variante de peligro, decididas en las preguntas 127 y 155 del plan:

- **Solo la lleva el botón que confirma, en su pantalla de confirmar.** El que lleva a esa pantalla es un enlace o un botón secundario.
- **Uno por pantalla, y nunca junto al color de tensión.**
- **La pantalla lleva la pregunta como título y la consecuencia escrita,** y el rótulo es un verbo con su objeto.
- **El color no informa:** lo que pasa lo dicen el título, el texto y el rótulo.

## Estados

Cada estado se distingue por una forma o una palabra, no por el color. La excepción es deshabilitado, que se distingue por el tono y por el texto que lo acompaña.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Reposo | `rest` | Nada: es la forma de partida |
| Foco | `focus` | El anillo de foco, por fuera |
| Pulsado | `pressed` | La caja se rellena de tinta, el rótulo pasa al color del fondo y aparece el marco de pulsado, por dentro. La principal y la secundaria se ven igual. La de peligro sigue en su color, con el marco |
| Deshabilitado | `disabled` | No hay relleno, y el borde y el rótulo van en el color de deshabilitado, que es la tinta al 50 %. La principal y la secundaria se ven igual. La de peligro no lo tiene |
| Esperando | `waiting` | Sigue como en pulsado, y el rótulo pasa a ser el texto de espera |
| Pulsado con foco | `pressed-focus` | El de pulsado más el anillo de foco |
| Deshabilitado con foco | `disabled-focus` | El de deshabilitado más el anillo de foco |
| Esperando con foco | `waiting-focus` | El de esperando más el anillo de foco |

**El foco se suma a los demás estados.** El anillo se dibuja siempre que el botón tiene el foco del teclado, también en pulsado, en deshabilitado y en esperando. El estado `focus` es el de reposo más el anillo. Cada combinación tiene su estado, su nodo y su captura: el anillo se pone encima sin cambiar nada más.

**Pulsado y foco no se confunden:** pulsado rellena la caja, y el foco la rodea por fuera.

La historia de cada estado lleva este identificador:

| Estado | Principal | Secundaria | De peligro |
|---|---|---|---|
| Reposo | `PrimaryRest` | `SecondaryRest` | `DangerRest` |
| Foco | `PrimaryFocus` | `SecondaryFocus` | `DangerFocus` |
| Pulsado | `PrimaryPressed` | `SecondaryPressed` | `DangerPressed` |
| Deshabilitado | `PrimaryDisabled` | `SecondaryDisabled` | |
| Esperando | `PrimaryWaiting` | `SecondaryWaiting` | `DangerWaiting` |
| Pulsado con foco | `PrimaryPressedFocus` | `SecondaryPressedFocus` | `DangerPressedFocus` |
| Deshabilitado con foco | `PrimaryDisabledFocus` | `SecondaryDisabledFocus` | |
| Esperando con foco | `PrimaryWaitingFocus` | `SecondaryWaitingFocus` | `DangerWaitingFocus` |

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
| La caja | Color del borde, en deshabilitado | `color.disabled` |
| La caja | Fondo, en la principal en reposo y en foco, y en pulsado y en esperando en la principal y en la secundaria | `color.ink` |
| La caja | Fondo y color del borde, en la de peligro, en todos sus estados | `color.danger-fill` |
| La caja | Fondo, en la secundaria en reposo y en foco, y en deshabilitado en las dos variantes | Ninguno |
| El rótulo | Familia | `font.family.work` |
| El rótulo | Tamaño | `font.size.body` |
| El rótulo | Peso | `font.weight.strong` |
| El rótulo | Interlineado | `font.leading.body` |
| El rótulo | Espacio entre palabras | `font.word-spacing.strong` |
| El rótulo | Color, sobre el fondo de tinta | `color.surface` |
| El rótulo | Color, sin fondo | `color.ink` |
| El rótulo | Color, en deshabilitado | `color.disabled` |
| El rótulo | Color, en la de peligro | `color.on-danger` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |
| El marco de pulsado | Grosor | `border.control` |
| El marco de pulsado | Color | El del rótulo |
| El marco de pulsado | Hueco hasta el borde de la caja, por dentro | `space.control.inset` |

- **Un estado con foco lleva los valores de su estado sin foco,** más el anillo.
- **El borde está siempre,** también en la principal, donde no se ve porque es del color del relleno. Así las dos variantes miden lo mismo.
- **En deshabilitado el borde es continuo,** con el mismo grosor.
- **El color de deshabilitado es la única excepción al mínimo de 7:1 en el texto.** Contra el fondo está a 3,32:1 de día y a 4,93:1 de noche, y contra la tinta, a 4,93:1 de día y a 3,32:1 de noche. WCAG no pide contraste a un control inactivo. Por eso el porqué va siempre en un texto junto al botón, a contraste completo.
- **El anillo de foco de un botón deshabilitado va en tinta,** como en los demás estados.
- **El anillo de foco no ocupa sitio:** no mueve lo que hay alrededor. Sobresale de la caja lo que miden su hueco y su grosor: quien coloca el botón deja ese sitio y no lo recorta.
- **Las esquinas del anillo de foco** siguen a las de la caja. Las del marco de pulsado son rectas.
- **El hueco del marco de pulsado** se mide desde la cara interior del borde de la caja.
- **El anillo y el marco se ven también en el modo de alto contraste del sistema.** Se hacen con un contorno o con un borde, no con una sombra, y en ese modo no se cambian sus colores.
- **Si el rótulo no cabe en una línea,** parte en varias y la caja crece hacia abajo. No se corta ni se encoge la letra.

## Con teclado y con lector de pantalla

- **Es un botón nativo.** Llega el foco con el tabulador, y se activa con Intro y con la barra espaciadora.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **Su nombre es su rótulo.** No hay botón sin texto.
- **Deshabilitado,** sigue recibiendo el foco y se anuncia como no disponible: lleva `aria-disabled="true"`, y nunca el atributo `disabled`, que lo sacaría del recorrido del tabulador. Al activarlo no pasa nada, y tampoco envía un formulario. Eso lo impide quien lo construye: `aria-disabled` no lo hace por sí solo.
- **El porqué de un botón deshabilitado** no lo dice el botón. Lo dice un texto junto a él, enlazado con `aria-describedby`. Ese texto no es opcional: no hay botón deshabilitado sin él.
- **Esperando,** conserva el foco y no se puede activar otra vez: lleva también `aria-disabled="true"`.
- **El texto de espera lo anuncia una región de estado,** con `role="status"`, que va junto al botón, fuera de él, y no se ve. Está oculta solo a la vista, no con `hidden` ni con `display: none`, y está en la página, vacía, antes de que cambie el texto: si nace con el texto puesto, no se anuncia. Cambiar el rótulo de un botón que tiene el foco no basta: un lector de pantalla puede no decirlo.

## Textos

- **El rótulo** lo pone quien usa el botón. Es un verbo, en una o dos palabras: «Guardar».
- **El texto de espera** también lo pone quien usa el botón. Es el mismo verbo en gerundio, con puntos suspensivos: «Guardando…».
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- El botón tiene sus estados: reposo, foco, pulsado, deshabilitado y esperando.
- Un botón secundario en espera no se confunde con uno principal en reposo: el primero lleva el marco de pulsado.
- Ningún estado usa el color de tensión.
- El rótulo del botón de peligro llega a 7:1 sobre su relleno: 7,53:1 de día y 7,28:1 de noche.

## Lo que no hace

- No lleva pictograma.
- No tiene estado al pasar el ratón.
- No tiene tamaños: hay uno.
- No se anima ni hace transiciones: los cambios de estado son inmediatos. Esperando no gira ni parpadea.
- No lleva a otra página: eso es el enlace.
- No tiene una variante de tensión.
- La de peligro no se deshabilita: ninguna pantalla lo pide, y no está dibujada.

## Registro de nodos

Componente `Button` del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `variant` y `state`. Todos los nodos se llaman `Button`: lo que distingue a cada uno son esas dos propiedades.

| `variant` | `state` | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `primary` | `rest` | `ca632bcd-c996-8084-8009-1450a0fded10` | ![](captures/primary-rest.light.png) | ![](captures/primary-rest.dark.png) |
| `primary` | `focus` | `ca632bcd-c996-8084-8009-1450a2423492` | ![](captures/primary-focus.light.png) | ![](captures/primary-focus.dark.png) |
| `primary` | `pressed` | `ca632bcd-c996-8084-8009-1450a33eb478` | ![](captures/primary-pressed.light.png) | ![](captures/primary-pressed.dark.png) |
| `primary` | `disabled` | `ca632bcd-c996-8084-8009-1450a459a5f5` | ![](captures/primary-disabled.light.png) | ![](captures/primary-disabled.dark.png) |
| `primary` | `waiting` | `ca632bcd-c996-8084-8009-1450a53729db` | ![](captures/primary-waiting.light.png) | ![](captures/primary-waiting.dark.png) |
| `primary` | `pressed-focus` | `ca632bcd-c996-8084-8009-14799b7508b2` | ![](captures/primary-pressed-focus.light.png) | ![](captures/primary-pressed-focus.dark.png) |
| `primary` | `disabled-focus` | `ca632bcd-c996-8084-8009-14799d40eb05` | ![](captures/primary-disabled-focus.light.png) | ![](captures/primary-disabled-focus.dark.png) |
| `primary` | `waiting-focus` | `ca632bcd-c996-8084-8009-14799e672829` | ![](captures/primary-waiting-focus.light.png) | ![](captures/primary-waiting-focus.dark.png) |
| `secondary` | `rest` | `ca632bcd-c996-8084-8009-1450a608e0e9` | ![](captures/secondary-rest.light.png) | ![](captures/secondary-rest.dark.png) |
| `secondary` | `focus` | `ca632bcd-c996-8084-8009-1450a6f0dacc` | ![](captures/secondary-focus.light.png) | ![](captures/secondary-focus.dark.png) |
| `secondary` | `pressed` | `ca632bcd-c996-8084-8009-1450a7e47b48` | ![](captures/secondary-pressed.light.png) | ![](captures/secondary-pressed.dark.png) |
| `secondary` | `disabled` | `ca632bcd-c996-8084-8009-1450a8c91c52` | ![](captures/secondary-disabled.light.png) | ![](captures/secondary-disabled.dark.png) |
| `secondary` | `waiting` | `ca632bcd-c996-8084-8009-1450a9b2bb0d` | ![](captures/secondary-waiting.light.png) | ![](captures/secondary-waiting.dark.png) |
| `secondary` | `pressed-focus` | `ca632bcd-c996-8084-8009-14799fabc057` | ![](captures/secondary-pressed-focus.light.png) | ![](captures/secondary-pressed-focus.dark.png) |
| `secondary` | `disabled-focus` | `ca632bcd-c996-8084-8009-1479a0ff9119` | ![](captures/secondary-disabled-focus.light.png) | ![](captures/secondary-disabled-focus.dark.png) |
| `secondary` | `waiting-focus` | `ca632bcd-c996-8084-8009-1479a1f6938e` | ![](captures/secondary-waiting-focus.light.png) | ![](captures/secondary-waiting-focus.dark.png) |
| `danger` | `rest` | `1a083b3a-2ed7-8051-8009-1a026c5b72bd` | ![](captures/danger-rest.light.png) | ![](captures/danger-rest.dark.png) |
| `danger` | `focus` | `1a083b3a-2ed7-8051-8009-1a026c996c32` | ![](captures/danger-focus.light.png) | ![](captures/danger-focus.dark.png) |
| `danger` | `pressed` | `1a083b3a-2ed7-8051-8009-1a026cd22ce4` | ![](captures/danger-pressed.light.png) | ![](captures/danger-pressed.dark.png) |
| `danger` | `waiting` | `1a083b3a-2ed7-8051-8009-1a026d07abc9` | ![](captures/danger-waiting.light.png) | ![](captures/danger-waiting.dark.png) |
| `danger` | `pressed-focus` | `1a083b3a-2ed7-8051-8009-1a026d3f731a` | ![](captures/danger-pressed-focus.light.png) | ![](captures/danger-pressed-focus.dark.png) |
| `danger` | `waiting-focus` | `1a083b3a-2ed7-8051-8009-1a026d7192f7` | ![](captures/danger-waiting-focus.light.png) | ![](captures/danger-waiting-focus.dark.png) |

- **Los nodos de `danger` no están dentro del componente,** sino en la página de la sesión de diseño 5, `03a46d67-49b0-8045-8009-19a89d5d1e3a`. Cada uno es un tablero, `Button / danger / <estado>`, con el botón dentro. En Penpot el componente `Button` solo tiene las variantes `primary` y `secondary`: el botón de peligro se dibuja como una copia de `primary` con los tokens de peligro encima (`color.danger-fill` y `color.on-danger`). El código sí tiene la variante `danger`.
