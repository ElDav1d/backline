# Campo de texto

Identificador: `TextField`.

## Para qué sirve

Escribir un dato corto, un texto largo, un importe o un código.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La raíz | `TextField` | Una columna con un solo hueco entre sus filas. Ocupa el ancho de la columna donde se pone |
| El rótulo | `label` | Qué se pide. Siempre a la vista, encima de la caja |
| La caja | `box` | Donde se escribe. Sin fondo, con borde |
| Lo escrito | `value` | El texto que ha puesto quien usa el campo |
| El texto de ejemplo | `placeholder` | Sale solo si el campo está vacío. Un ejemplo de lo que se escribe |
| La moneda | `suffix` | Solo en el importe: va dentro de la caja, a la derecha |
| El mensaje de error | `message` | Una fila con el aspa y el texto del error. Va debajo de la caja, solo en error |
| El aspa | `pictogram` | El pictograma `pictograms/cross.svg`, dentro del mensaje |
| El texto del error | `error message` | Qué falla y cómo arreglarlo |
| La ayuda | `help` | Un texto bajo la caja |
| El anillo de foco | `focus ring` | Un marco por fuera de la caja. Aparece con el foco del teclado |

## Variantes

Propiedad `variant`.

| Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Texto | `text` | Un dato corto | Una caja de una línea |
| Área de texto | `textarea` | Un texto largo | La caja mide 98 px en el nodo, tres líneas. Crece hacia abajo con lo escrito |
| Importe | `amount` | Una cantidad de dinero | Lleva el teclado de números. La moneda va dentro de la caja, a la derecha. El nodo mide 160 px de ancho |
| Código | `code` | El código de 6 cifras | Un solo campo, no seis casillas. Las cifras van separadas con un espaciado de 6 px en el nodo, que no tiene token. El nodo mide 160 px de ancho |

## Estados

Propiedad `state`. Cada estado se distingue por una forma o una palabra, no por el color.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Vacío | `empty` | La caja sin nada escrito y con el texto de ejemplo |
| Con texto | `filled` | La caja con lo escrito |
| Foco | `focus` | El de con texto más el anillo de foco, por fuera |
| Error | `error` | El borde de la caja en el color de tensión y, debajo, el aspa y el texto del error |
| Error con foco | `error-focus` | El de error más el anillo de foco |

**Los estados están dibujados en la variante `text`.** El área de texto, el importe y el código solo tienen el nodo con texto: sus demás estados son los de `text`, sin nodo propio.

**El foco se suma a cualquier estado.** El anillo se dibuja siempre que el campo tiene el foco del teclado.

La historia de cada estado lleva este identificador:

| Estado | Texto | Área de texto | Importe | Código |
|---|---|---|---|---|
| Vacío | `TextEmpty` | No tiene | No tiene | No tiene |
| Con texto | `TextFilled` | `TextareaFilled` | `AmountFilled` | `CodeFilled` |
| Foco | `TextFocus` | No tiene | No tiene | No tiene |
| Error | `TextError` | No tiene | No tiene | No tiene |
| Error con foco | `TextErrorFocus` | No tiene | No tiene | No tiene |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La raíz | Hueco entre el rótulo y la caja, y entre las filas | `space.field.gap` |
| La caja | Alto | `size.control` |
| La caja | Grosor del borde, por dentro de la caja | `border.control` |
| La caja | Color del borde | `color.ink` |
| La caja | Color del borde, en error | `color.tension` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Relleno a los lados, y hueco entre el texto y lo que lleve a la derecha | `space.field.inline` |
| La caja | Relleno arriba y abajo | `space.control.block` |
| La caja | Fondo | Ninguno |
| El rótulo, el valor, el texto de ejemplo, la moneda, la ayuda y el texto del error | Familia | `font.family.work` |
| El rótulo, el valor, el texto de ejemplo, la moneda, la ayuda y el texto del error | Tamaño | `font.size.body` |
| El rótulo, el valor, el texto de ejemplo, la moneda, la ayuda y el texto del error | Peso | `font.weight.regular` |
| El rótulo, el valor, el texto de ejemplo, la moneda, la ayuda y el texto del error | Interlineado | `font.leading.body` |
| El rótulo, el valor, el texto de ejemplo, la moneda, la ayuda y el texto del error | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo, la ayuda y el texto del error | Color | `color.ink` |
| El valor y la moneda | Color | `color.ink` |
| El texto de ejemplo | Color | `color.placeholder` |
| El mensaje de error | Hueco entre la caja y el mensaje | `space.field.message` |
| El mensaje de error | Hueco debajo del mensaje | `space.field.message` |
| El mensaje de error | Hueco entre el aspa y el texto | `space.field.pictogram` |
| El aspa | Ancho y alto | `size.pictogram` |
| El aspa | Color | `color.tension` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Hueco hasta la caja | `space.control.inset` |

- **El borde va por dentro de la caja:** no cambia su medida.
- **El texto de ejemplo no sustituye al rótulo.** El rótulo está siempre a la vista, también con el campo lleno.
- **`color.placeholder` es la tinta al 75 %.** Sobre `color.surface` está a 7,45:1 en los dos temas, y por eso un texto de ejemplo cumple el mínimo de 7:1.
- **En el nodo, `space.field.message` y `space.field.gap` valen lo mismo,** 8 px: el componente es una columna con un solo hueco, `space.field.gap`.
- **El mensaje de error lleva debajo el mismo hueco que encima,** `space.field.message`, para que no se pegue a lo que viene después. Decidido por David el 19 de diciembre, en la pregunta 198. En el nodo es el relleno de abajo del mensaje, que hace crecer el campo en error 8 px.
- **Las esquinas del anillo de foco** siguen a las de la caja.
- **El anillo de foco no ocupa sitio:** no mueve lo que hay alrededor. Quien coloca el campo deja ese sitio y no lo recorta.
- **El anillo y el borde se ven también en el modo de alto contraste del sistema.** Se hacen con un contorno o con un borde, no con una sombra, y en ese modo no se cambian sus colores.
- **El aspa es la de `pictograms/cross.svg`** y va oculta al lector de pantalla: el error lo dice el texto.
- **La caja del área de texto crece hacia abajo** con lo escrito. El importe y el código no crecen.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **Es un campo nativo.** Llega el foco con el tabulador. El área de texto es un `textarea`.
- **El rótulo es su nombre,** y está enlazado al campo. El texto de ejemplo no es el nombre.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **El error se dice con texto,** junto al campo. El campo lleva `aria-invalid="true"` y `aria-describedby` apuntando al mensaje, y así el lector de pantalla lo dice cuando el campo tiene el foco. El mensaje no va en una región viva ni con `role="alert"`: varios campos con error a la vez serían varias interrupciones a un tiempo. El error aparece al enviar el formulario, no al salir del campo: entonces el formulario, no el campo, lleva el foco al primer campo con error.
- **El importe** lleva el teclado de números. La moneda va junto al valor.
- **El código** admite pegar y el autocompletado del sistema: lleva `autocomplete="one-time-code"` e `inputmode="numeric"`.

## Textos

- **El rótulo** dice qué se pide, en pocas palabras: «Qué pieza es».
- **El texto de ejemplo** empieza por «Por ejemplo,».
- **El error dice qué falla y cómo arreglarlo,** sin hablar de lo que pasa detrás.
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- Cubre el texto corto, el área de texto, el importe y el código de 6 cifras.
- El error se dice con texto, junto al campo, y el lector de pantalla lo anuncia.
- El código de 6 cifras admite pegar y el autocompletado del sistema.

## Lo que no hace

- No lleva pictograma dentro de la caja.
- No valida por su cuenta: el error llega desde fuera.
- No lleva contador de caracteres.
- El código no son seis casillas.
- No tiene estado deshabilitado. Un dato que no se puede cambiar se enseña como texto, con quién puede cambiarlo, y no como un campo apagado.

## Registro de nodos

Componente `TextField` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `variant` y `state`. No están en la página del README antiguo. Todos los nodos se llaman `TextField`: lo que distingue a cada uno son esas dos propiedades.

| `variant` | `state` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `text` | `empty` | «Qué pieza es», «Por ejemplo, ampli de bajo» | `19d0d958-8dfb-80ae-8009-1891e6bdfbb6` | ![](captures/text-empty.light.png) | ![](captures/text-empty.dark.png) |
| `text` | `filled` | «Qué pieza es», «Amplificador de bajo» | `19d0d958-8dfb-80ae-8009-1891f4b9efa2` | ![](captures/text-filled.light.png) | ![](captures/text-filled.dark.png) |
| `text` | `focus` | «Qué pieza es», «Amplificador de bajo» | `19d0d958-8dfb-80ae-8009-1891fa455810` | ![](captures/text-focus.light.png) | ![](captures/text-focus.dark.png) |
| `text` | `error` | «Qué pieza es», error «Escribe qué pieza es.» | `19d0d958-8dfb-80ae-8009-1891fcf36c42` | ![](captures/text-error.light.png) | ![](captures/text-error.dark.png) |
| `text` | `error-focus` | «Qué pieza es», error «Escribe qué pieza es.» | `19d0d958-8dfb-80ae-8009-1892042db608` | ![](captures/text-error-focus.light.png) | ![](captures/text-error-focus.dark.png) |
| `textarea` | `filled` | «Notas para las otras bandas» | `19d0d958-8dfb-80ae-8009-18921a8745a7` | ![](captures/textarea-filled.light.png) | ![](captures/textarea-filled.dark.png) |
| `amount` | `filled` | «Importe», «40», «€» | `19d0d958-8dfb-80ae-8009-18921b46ab6d` | ![](captures/amount-filled.light.png) | ![](captures/amount-filled.dark.png) |
| `code` | `filled` | «Código de 6 cifras», «482015», ayuda «Te lo hemos enviado por correo.» | `19d0d958-8dfb-80ae-8009-18921c485f14` | ![](captures/code-filled.light.png) | ![](captures/code-filled.dark.png) |

- **Los nodos del importe y del código miden 160 px de ancho.** El ancho no es del componente.
- **No hay nodo del área de texto, del importe ni del código en los demás estados:** son los del texto.
