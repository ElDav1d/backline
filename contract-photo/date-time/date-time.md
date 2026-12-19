# Fecha y hora

Identificador: `DateTime`.

## Para qué sirve

Elegir un día o una hora. Son dos campos separados, uno para la fecha y otro para la hora.

## Anatomía

Es la caja del campo de texto. Lo que no se dice aquí, está en `contract-photo/text-field/text-field.md`: la caja, el rótulo, el mensaje de error, la ayuda y el anillo de foco.

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La raíz | `DateTime` | Una columna, como la del campo de texto |
| El rótulo | `label` | Qué se pide. Siempre a la vista, encima |
| La caja | `box` | La del campo de texto, sin fondo y con borde |
| Lo escrito | `value` | El día o la hora |
| El formato | `placeholder` | Vacío, enseña el formato: «dd/mm/aaaa» o «hh:mm» |

Son los campos de fecha y de hora del sistema (`<input type="date">` y `<input type="time">`), como el selector usa la lista del sistema: validan la fecha solos. El navegador puede pintar su propio pictograma de calendario o de reloj a la derecha: no está dibujado y no es contrato.

## Variantes

Propiedad `kind`.

| Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Fecha | `date` | Un día | El nodo mide 200 px de ancho |
| Hora | `time` | Una hora | El nodo mide 142 px de ancho |

El ancho no es del componente.

## Estados

Propiedad `state`. El foco es el del campo de texto, con sus reglas, y no tiene nodo propio. El error sí lo tiene: decidido en las preguntas 190 y 198.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Vacío | `empty` | El formato en el color del texto de ejemplo |
| Con valor | `filled` | El día o la hora |
| Error | `error` | El borde de la caja en el color de tensión y, debajo, el aspa y el texto del error, con su hueco debajo |

- **El error tiene nodo propio** desde la pregunta 190: el estado de error de este componente es el del campo de texto, y antes no estaba dibujado. Decidido por David el 18 de diciembre.
- **Una fecha en error enseña lo que se escribió,** un día fuera de rango: en el nodo, «21/12/2026». El texto de muestra es «Elige un día entre hoy y el sábado 19, el del concierto.».
- **Una hora en error está vacía:** enseña el formato, «hh:mm», en el color del texto de ejemplo. El texto de muestra es «Pon la hora de recogida.».
- **La hora vacía** (`time` con `empty`) se dibujó con la pregunta 190: enseña la pista «hh:mm».
- **El error de dejar la fecha vacía,** «Elige el día del concierto.», tiene el mismo estado, con ese texto: su nodo no está dibujado.
- **El fallo al guardar no va aquí:** va en el aviso de arriba de la pantalla, como en el resto de formularios (pregunta 190).

La historia de cada estado lleva este identificador:

| Estado | Fecha | Hora |
|---|---|---|
| Vacío | `DateEmpty` | `TimeEmpty` |
| Con valor | `DateFilled` | `TimeFilled` |
| Error | `DateError` | `TimeError` |

## A qué token va cada propiedad

Son los del campo de texto. Se repiten aquí para que esta tabla se lea sola.

| Parte | Propiedad | Token |
|---|---|---|
| La raíz | Hueco entre el rótulo y la caja, y entre las filas | `space.field.gap` |
| La caja | Alto | `size.control` |
| La caja | Grosor del borde, por dentro de la caja | `border.control` |
| La caja | Color del borde | `color.ink` |
| La caja | Color del borde, en error | `color.tension` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Relleno a los lados | `space.field.inline` |
| La caja | Relleno arriba y abajo | `space.control.block` |
| La caja | Fondo | Ninguno |
| El rótulo, el valor, el formato, la ayuda y el texto del error | Familia | `font.family.work` |
| El rótulo, el valor, el formato, la ayuda y el texto del error | Tamaño | `font.size.body` |
| El rótulo, el valor, el formato, la ayuda y el texto del error | Peso | `font.weight.regular` |
| El rótulo, el valor, el formato, la ayuda y el texto del error | Interlineado | `font.leading.body` |
| El rótulo, el valor, el formato, la ayuda y el texto del error | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo, la ayuda y el texto del error | Color | `color.ink` |
| El valor | Color | `color.ink` |
| El formato | Color | `color.placeholder` |
| El mensaje de error | Hueco entre la caja y el mensaje | `space.field.message` |
| El mensaje de error | Hueco debajo del mensaje | `space.field.message` |
| El mensaje de error | Hueco entre el aspa y el texto | `space.field.pictogram` |
| El aspa | Ancho y alto | `size.pictogram` |
| El aspa | Color | `color.tension` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **Las reglas de foco y de error son las del campo de texto.**
- **El mensaje de error lleva debajo el mismo hueco que encima,** `space.field.message`, para que no se pegue a lo que viene después. Decidido por David el 19 de diciembre, en la pregunta 198. En el nodo es el relleno de abajo del mensaje.
- **El borde de una caja en error es `color.tension`,** como el aspa, y no cambia su medida.
- **El día de la semana no se enseña aquí:** se decide al diseñar la hoja (#33).
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.
- **No se ha probado en un móvil real.**

## Con teclado y con lector de pantalla

- **Se rellena con teclado, sin depender de un calendario emergente.** En el ordenador, cifra a cifra: el campo viene partido en día, mes y año, y las barras no se teclean.
- **En el móvil,** al tocarlos se abre el calendario o la rueda del sistema. No hay calendario propio. Tampoco hace falta usar el del sistema para rellenarlo: se puede teclear.
- **El rótulo es su nombre,** enlazado al campo.
- **El error** se dice como en el campo de texto: con texto, junto al campo, con `aria-invalid` y `aria-describedby`, sin región viva.

## Textos

- **El rótulo** dice qué se pide: «Día del concierto», «Apertura».
- **El formato** es «dd/mm/aaaa» o «hh:mm».
- **Los textos de las capturas son de muestra:** «19/12/2026» y «21:30».

## Requisitos propios

- Se rellena con teclado, sin depender de un calendario emergente.

## Lo que no hace

- No es un solo campo de fecha y hora juntas.
- No hay calendario propio.
- No hay rangos.
- No tiene estado deshabilitado, como el campo de texto: un dato que no se puede cambiar se enseña como texto, con quién puede cambiarlo, y no como un campo apagado.

## Registro de nodos

Componente `DateTime` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `kind` y `state`. No están en la página del README antiguo. Todos los nodos se llaman `DateTime`: lo que distingue a cada uno son esas dos propiedades.

| `kind` | `state` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `date` | `empty` | «Día del concierto», «dd/mm/aaaa» | `19d0d958-8dfb-80ae-8009-1895498b5c04` | ![](captures/date-empty.light.png) | ![](captures/date-empty.dark.png) |
| `date` | `filled` | «Día del concierto», «19/12/2026» | `19d0d958-8dfb-80ae-8009-18954a80c7d7` | ![](captures/date-filled.light.png) | ![](captures/date-filled.dark.png) |
| `time` | `filled` | «Apertura», «21:30» | `19d0d958-8dfb-80ae-8009-18954b21d2fa` | ![](captures/time-filled.light.png) | ![](captures/time-filled.dark.png) |
| `date` | `error` | «Reconfirmar hasta el», «21/12/2026», error «Elige un día entre hoy y el sábado 19, el del concierto.» | `bc8d00ff-0fd3-8012-8009-1d9cb2903a3e` | ![](captures/date-error.light.png) | ![](captures/date-error.dark.png) |
| `time` | `empty` | «Apertura», «hh:mm» | `bc8d00ff-0fd3-8012-8009-1d9d5fc6fe32` | ![](captures/time-empty.light.png) | ![](captures/time-empty.dark.png) |
| `time` | `error` | «Recogida a las», «hh:mm», error «Pon la hora de recogida.» | `bc8d00ff-0fd3-8012-8009-1d9d6b51a512` | ![](captures/time-error.light.png) | ![](captures/time-error.dark.png) |
