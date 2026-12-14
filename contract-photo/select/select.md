# Selector

Identificador: `Select`.

## Para qué sirve

Elegir una opción de una lista cerrada, sin escribir.

## Anatomía

Es la caja del campo de texto, con una flecha a la derecha. Lo que no se dice aquí, está en `contract-photo/text-field/text-field.md`: la caja, el rótulo, el mensaje de error, la ayuda y el anillo de foco.

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La raíz | `Select` | Una columna, como la del campo de texto |
| El rótulo | `label` | Qué se elige. Siempre a la vista, encima |
| La caja | `box` | La del campo de texto, sin fondo y con borde |
| Lo elegido | `value` | La opción elegida |
| La invitación | `placeholder` | Sin elegir, dice qué hay que elegir |
| La flecha | `chevron` | El pictograma `pictograms/chevron.svg`, girado 90° hacia abajo, a la derecha, en el color del valor. No hay fichero nuevo |
| El mensaje de error | `message` | El aspa y el texto del error, debajo de la caja |
| La ayuda | `help` | El porqué de un selector deshabilitado |
| El anillo de foco | `focus ring` | Un marco por fuera de la caja |

Solo se dibuja cerrado. Al abrirlo, la lista es la del sistema (un `<select>` nativo): no hay lista propia.

## Variantes

No tiene.

## Estados

Propiedad `state`. Los mismos que los del campo de texto y con las mismas reglas.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Vacío | `empty` | La invitación en el color del texto de ejemplo |
| Con opción | `filled` | La opción elegida |
| Foco | `focus` | El de con opción más el anillo de foco, por fuera |
| Error | `error` | El borde de la caja en el color de tensión y, debajo, el aspa y el texto del error |
| Error con foco | `error-focus` | El de error más el anillo de foco |
| Deshabilitado | `disabled` | El borde y el valor en el color de deshabilitado. Debajo, la ayuda dice el porqué |
| Deshabilitado con foco | `disabled-focus` | El de deshabilitado más el anillo de foco |

**El foco se suma a cualquier estado.**

La historia de cada estado lleva este identificador:

| Estado | Identificador |
|---|---|
| Vacío | `Empty` |
| Con opción | `Filled` |
| Foco | `Focus` |
| Error | `Error` |
| Error con foco | `ErrorFocus` |
| Deshabilitado | `Disabled` |
| Deshabilitado con foco | `DisabledFocus` |

## A qué token va cada propiedad

Son los del campo de texto. Se repiten aquí para que esta tabla se lea sola.

| Parte | Propiedad | Token |
|---|---|---|
| La raíz | Hueco entre el rótulo y la caja, y entre las filas | `space.field.gap` |
| La caja | Alto | `size.control` |
| La caja | Grosor del borde, por dentro de la caja | `border.control` |
| La caja | Color del borde | `color.ink` |
| La caja | Color del borde, en error | `color.tension` |
| La caja | Color del borde, en deshabilitado | `color.disabled` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Relleno a los lados, y hueco entre el texto y la flecha | `space.field.inline` |
| La caja | Relleno arriba y abajo | `space.control.block` |
| La caja | Fondo | Ninguno |
| El rótulo, el valor, la invitación, la ayuda y el texto del error | Familia | `font.family.work` |
| El rótulo, el valor, la invitación, la ayuda y el texto del error | Tamaño | `font.size.body` |
| El rótulo, el valor, la invitación, la ayuda y el texto del error | Peso | `font.weight.regular` |
| El rótulo, el valor, la invitación, la ayuda y el texto del error | Interlineado | `font.leading.body` |
| El rótulo, el valor, la invitación, la ayuda y el texto del error | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo, la ayuda y el texto del error | Color | `color.ink` |
| El valor | Color | `color.ink` |
| El valor, en deshabilitado | Color | `color.disabled` |
| La invitación | Color | `color.placeholder` |
| La flecha | Color | El del valor |
| El mensaje de error | Hueco entre la caja y el mensaje | `space.field.message` |
| El mensaje de error | Hueco entre el aspa y el texto | `space.field.pictogram` |
| El aspa | Ancho y alto | `size.pictogram` |
| El aspa | Color | `color.tension` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **Las reglas de foco, de error y de deshabilitado son las del campo de texto.**
- **La flecha ocupa lo que mide el pictograma** y va a la derecha, a `space.field.inline` del borde.
- **En deshabilitado, la flecha pasa al color de deshabilitado,** como el valor.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **Es un `<select>` nativo.** Se abre y se elige con teclado y con lector de pantalla, sin hacer nada más. La lista abierta es la del sistema.
- **El rótulo es su nombre,** enlazado al selector.
- **El error y el deshabilitado** se dicen como en el campo de texto: `aria-invalid`, `aria-describedby` al mensaje o a la ayuda, y el mensaje en una región viva.
- **La flecha está oculta al lector de pantalla,** con `aria-hidden="true"`.

## Textos

- **El rótulo** dice qué se elige: «Quién la pone».
- **La invitación** dice qué hay que hacer: «Elige una banda».
- **El error dice qué falla y cómo arreglarlo.**
- **Los textos de las capturas son de muestra:** la opción es «La segunda banda», el error, «Elige quién pone la pieza.» y la ayuda, «Solo lo cambia quien creó la hoja.».

## Requisitos propios

- Se abre y se elige con teclado y con lector de pantalla.

## Lo que no hace

- No pinta la lista abierta.
- No busca ni filtra.
- No permite elegir varias.

## Registro de nodos

Componente `Select` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con la propiedad `state`. No están en la página del README antiguo. Todos los nodos se llaman `Select`: lo que distingue a cada uno es esa propiedad.

| `state` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | «Quién la pone», «Elige una banda» | `19d0d958-8dfb-80ae-8009-18937cf58194` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | «Quién la pone», «La segunda banda» | `19d0d958-8dfb-80ae-8009-18937e2f6152` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `focus` | «Quién la pone», «La segunda banda» | `19d0d958-8dfb-80ae-8009-18937f54e6a2` | ![](captures/focus.light.png) | ![](captures/focus.dark.png) |
| `error` | «Quién la pone», error «Elige quién pone la pieza.» | `19d0d958-8dfb-80ae-8009-1893804532d2` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `error-focus` | «Quién la pone», error «Elige quién pone la pieza.» | `19d0d958-8dfb-80ae-8009-1893a898e02b` | ![](captures/error-focus.light.png) | ![](captures/error-focus.dark.png) |
| `disabled` | «Quién la pone», «La segunda banda», ayuda «Solo lo cambia quien creó la hoja.» | `19d0d958-8dfb-80ae-8009-1893aabc6a54` | ![](captures/disabled.light.png) | ![](captures/disabled.dark.png) |
| `disabled-focus` | «Quién la pone», «La segunda banda», ayuda «Solo lo cambia quien creó la hoja.» | `19d0d958-8dfb-80ae-8009-1893ab9d99f6` | ![](captures/disabled-focus.light.png) | ![](captures/disabled-focus.dark.png) |
