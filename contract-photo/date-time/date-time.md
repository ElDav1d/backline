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

Propiedad `state`. Foco y error son los del campo de texto, con sus reglas, y no tienen nodo propio.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Vacío | `empty` | El formato en el color del texto de ejemplo |
| Con valor | `filled` | El día o la hora |

El error que queda es dejar la fecha vacía. El texto de muestra es «Elige el día del concierto.».

La historia de cada estado lleva este identificador:

| Estado | Fecha | Hora |
|---|---|---|
| Vacío | `DateEmpty` | No tiene |
| Con valor | `DateFilled` | `TimeFilled` |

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
| El mensaje de error | Hueco entre el aspa y el texto | `space.field.pictogram` |
| El aspa | Ancho y alto | `size.pictogram` |
| El aspa | Color | `color.tension` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **Las reglas de foco y de error son las del campo de texto.**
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

Componente `DateTime` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `kind` y `state`. No están en la página del README antiguo. Todos los nodos se llaman `DateTime`: lo que distingue a cada uno son esas dos propiedades. No hay nodo `time` con `empty`.

| `kind` | `state` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `date` | `empty` | «Día del concierto», «dd/mm/aaaa» | `19d0d958-8dfb-80ae-8009-1895498b5c04` | ![](captures/date-empty.light.png) | ![](captures/date-empty.dark.png) |
| `date` | `filled` | «Día del concierto», «19/12/2026» | `19d0d958-8dfb-80ae-8009-18954a80c7d7` | ![](captures/date-filled.light.png) | ![](captures/date-filled.dark.png) |
| `time` | `filled` | «Apertura», «21:30» | `19d0d958-8dfb-80ae-8009-18954b21d2fa` | ![](captures/time-filled.light.png) | ![](captures/time-filled.dark.png) |
