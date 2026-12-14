# Opción

Identificador: `Option`.

## Para qué sirve

Elegir una entre varias, o marcar una casilla. El componente es una sola opción: el grupo se describe aquí y no tiene nodo.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La raíz | `Option` | Una fila de alto `size.target`. Se pulsa entera: el control y el rótulo |
| El control | `control` | El círculo o la casilla, con borde |
| La marca | `mark` | El punto de la elegida o el visto de la marcada |
| El rótulo | `label` | El texto de la opción. Llega desde fuera |
| El anillo de foco | `focus ring` | Un marco por fuera. Rodea la fila entera, no solo el control |

**El grupo** lleva su pregunta encima, en `font.weight.strong`, para no confundirla con el rótulo de un campo. Un lector de pantalla la anuncia: el grupo es un `fieldset` con su `legend`.

- **El error del grupo va debajo de las opciones,** con el aspa y el texto, como en el campo de texto. Entonces los controles pasan el borde al color de tensión.
- **Un grupo deshabilitado lleva el porqué debajo,** a contraste completo.
- **Las opciones de un grupo nunca son una lista cerrada de piezas:** el nombre de una pieza se escribe a mano.

## Variantes

Propiedad `kind`.

| Variante | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Una entre varias | `radio` | Se elige una sola | El control es redondo. La elegida lleva un punto dentro, de `size.option-mark`, en tinta |
| Casilla | `checkbox` | Se marca o no, cada una por su cuenta | El control lleva las esquinas del radio de control. La marcada se rellena de tinta y lleva el visto, `pictograms/check.svg`, en el color del fondo |

## Estados

Propiedad `state`. La marcada se distingue por la forma, el punto o el visto, no solo por el color.

| Estado | Identificador | Qué lo distingue |
|---|---|---|
| Sin marcar | `unchecked` | El control vacío |
| Marcada | `checked` | El punto o el visto |
| Foco | `focus` | La de sin marcar más el anillo de foco |
| Marcada con foco | `checked-focus` | La de marcada más el anillo de foco |
| Deshabilitada | `disabled` | Dibujada marcada: el control, la marca y el rótulo en el color de deshabilitado |
| Error | `error` | Sin marcar, con el borde del control en el color de tensión |

**El foco se suma a sin marcar y a marcada.** El anillo rodea la fila entera.

La historia de cada estado lleva este identificador:

| Estado | Una entre varias | Casilla |
|---|---|---|
| Sin marcar | `RadioUnchecked` | `CheckboxUnchecked` |
| Marcada | `RadioChecked` | `CheckboxChecked` |
| Foco | `RadioFocus` | `CheckboxFocus` |
| Marcada con foco | `RadioCheckedFocus` | `CheckboxCheckedFocus` |
| Deshabilitada | `RadioDisabled` | `CheckboxDisabled` |
| Error | `RadioError` | `CheckboxError` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La raíz | Alto | `size.target` |
| La raíz | Hueco entre el control y el rótulo | `space.option.gap` |
| El control | Ancho y alto | `size.option` |
| El control | Grosor del borde, por dentro | `border.control` |
| El control | Color del borde | `color.ink` |
| El control | Color del borde, en error | `color.tension` |
| El control | Color del borde, en deshabilitada | `color.disabled` |
| El control | Radio de las esquinas, en la casilla | `radius.control` |
| El control | Radio de las esquinas, en la redonda | Redondo del todo |
| El control | Fondo, en la casilla marcada | `color.ink` |
| El control | Fondo, en la casilla marcada y deshabilitada | `color.disabled` |
| El control | Fondo, en los demás casos | Ninguno |
| La marca | Punto de la redonda: ancho y alto | `size.option-mark` |
| La marca | Punto de la redonda: color | `color.ink` |
| La marca | Visto de la casilla: color | `color.surface` |
| La marca | Color, en deshabilitada | `color.disabled` |
| El rótulo | Familia | `font.family.work` |
| El rótulo | Tamaño | `font.size.body` |
| El rótulo | Peso | `font.weight.regular` |
| El rótulo | Interlineado | `font.leading.body` |
| El rótulo | Espacio entre palabras | `font.word-spacing.regular` |
| El rótulo | Color | `color.ink` |
| El rótulo | Color, en deshabilitada | `color.disabled` |
| El anillo de foco | Grosor | `border.focus` |
| El anillo de foco | Color | `color.ink` |
| El anillo de foco | Radio de las esquinas | 8 px, sin token |
| La pregunta del grupo | Peso | `font.weight.strong` |
| El error del grupo | Aspa, ancho y alto | `size.pictogram` |
| El error del grupo | Aspa, color | `color.tension` |
| El error del grupo | Hueco entre el aspa y el texto | `space.field.pictogram` |

- **El anillo rodea la fila, no el control.** En el nodo sobresale 9 px a cada lado y queda 1 px por dentro arriba y abajo.
- **En el nodo, el borde va por dentro del control.**
- **El control mide 24 px y la fila, 44:** la zona de toque es la fila entera.
- **El anillo y el borde se ven también en el modo de alto contraste del sistema.** Se hacen con un contorno o con un borde, no con una sombra, y en ese modo no se cambian sus colores.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **Son controles nativos:** `input type="radio"` y `input type="checkbox"`. Llega el foco con el tabulador.
- **El rótulo es su nombre,** y pulsarlo marca la opción.
- **El grupo lleva su pregunta,** y el lector de pantalla la anuncia: `fieldset` con `legend`.
- **El anillo de foco solo sale con el foco del teclado,** no al tocar ni al pulsar con el ratón.
- **El error del grupo** se dice con texto, debajo de las opciones, y el lector de pantalla lo anuncia como el del campo de texto.
- **La marca está oculta al lector de pantalla:** el estado lo dice el control.

## Textos

- **El rótulo** lo pone quien usa la opción.
- **La pregunta del grupo** dice qué se elige.
- **El texto de las capturas es de muestra:** «La segunda banda».

## Requisitos propios

- El grupo tiene su pregunta, y el lector de pantalla la anuncia.
- La opción marcada se distingue por algo más que el color.

## Lo que no hace

- No hay estado intermedio en la casilla.
- No es un interruptor.
- Una opción no va fuera de un grupo con su pregunta.

## Registro de nodos

Componente `Option` de la página nueva de la sesión de diseño 3, `19d0d958-8dfb-80ae-8009-186027a6d08c`, del archivo de Penpot que dice `contract-photo/README.md`, con las propiedades `kind` y `state`. No están en la página del README antiguo. Todos los nodos se llaman `Option` y llevan el texto de muestra «La segunda banda»: lo que distingue a cada uno son esas dos propiedades.

| `kind` | `state` | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `radio` | `unchecked` | `19d0d958-8dfb-80ae-8009-1894632724ab` | ![](captures/radio-unchecked.light.png) | ![](captures/radio-unchecked.dark.png) |
| `radio` | `checked` | `19d0d958-8dfb-80ae-8009-189464317a04` | ![](captures/radio-checked.light.png) | ![](captures/radio-checked.dark.png) |
| `radio` | `focus` | `19d0d958-8dfb-80ae-8009-189464a574af` | ![](captures/radio-focus.light.png) | ![](captures/radio-focus.dark.png) |
| `radio` | `checked-focus` | `19d0d958-8dfb-80ae-8009-1894651e0c7a` | ![](captures/radio-checked-focus.light.png) | ![](captures/radio-checked-focus.dark.png) |
| `radio` | `disabled` | `19d0d958-8dfb-80ae-8009-189465b5eaf2` | ![](captures/radio-disabled.light.png) | ![](captures/radio-disabled.dark.png) |
| `radio` | `error` | `19d0d958-8dfb-80ae-8009-1894663164f3` | ![](captures/radio-error.light.png) | ![](captures/radio-error.dark.png) |
| `checkbox` | `unchecked` | `19d0d958-8dfb-80ae-8009-18948d94499d` | ![](captures/checkbox-unchecked.light.png) | ![](captures/checkbox-unchecked.dark.png) |
| `checkbox` | `checked` | `19d0d958-8dfb-80ae-8009-18948e22f46a` | ![](captures/checkbox-checked.light.png) | ![](captures/checkbox-checked.dark.png) |
| `checkbox` | `focus` | `19d0d958-8dfb-80ae-8009-18948ee65864` | ![](captures/checkbox-focus.light.png) | ![](captures/checkbox-focus.dark.png) |
| `checkbox` | `checked-focus` | `19d0d958-8dfb-80ae-8009-18948f6940fd` | ![](captures/checkbox-checked-focus.light.png) | ![](captures/checkbox-checked-focus.dark.png) |
| `checkbox` | `disabled` | `19d0d958-8dfb-80ae-8009-18949016c003` | ![](captures/checkbox-disabled.light.png) | ![](captures/checkbox-disabled.dark.png) |
| `checkbox` | `error` | `19d0d958-8dfb-80ae-8009-189490b4ed4e` | ![](captures/checkbox-error.light.png) | ![](captures/checkbox-error.dark.png) |
