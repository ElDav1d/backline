# Aviso

Identificador: `Notice`.

## Para qué sirve

Dice algo que acaba de pasar o que está por pasar, en el sitio de la página al que afecta. Se queda ahí: no desaparece solo.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La caja | `Notice` | Una fila con el pictograma y el texto. Ocupa el ancho de la columna |
| El pictograma | `pictogram` | Va a la izquierda, a la altura de la primera línea del texto. Llega desde fuera |
| El texto | `text` | Una o dos frases. Llega desde fuera |

## Variantes

Son los tres tipos. La escala es la de la etiqueta de estado: sin caja, con borde y rellena.

| Tipo | Identificador | Cuándo se usa | Cómo se ve |
|---|---|---|---|
| Información | `info` | Ha pasado algo y no hay nada que hacer | Sin caja a la vista: el pictograma y el texto, en tinta |
| Tensión | `tension` | Algo pide atención, y no ha fallado nada | La caja con borde. El borde y el pictograma van en el color de tensión, y el texto, en tinta |
| Error | `error` | Algo ha fallado | La caja rellena del color de tensión, con el aspa y el texto en oscuro |

## Estados

No tiene estados: no se pulsa ni recibe el foco. La historia de cada tipo lleva este identificador:

| Tipo | Identificador de su historia |
|---|---|
| Información | `Info` |
| Tensión | `Tension` |
| Error | `Error` |

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La caja | Relleno a los lados | `space.notice.inline` |
| La caja | Relleno arriba y abajo | `space.notice.block` |
| La caja | Hueco entre el pictograma y el texto | `space.notice.gap` |
| La caja | Radio de las esquinas | `radius.control` |
| La caja | Grosor del borde | `border.control` |
| La caja | Color del borde, en tensión | `color.tension` |
| La caja | Color del borde, en error | `color.on-tension` |
| La caja | Borde, en información | No hay: su sitio se guarda con relleno |
| La caja | Fondo, en error | `color.tension-fill` |
| La caja | Fondo, en información y en tensión | Ninguno |
| El pictograma | Ancho y alto | `size.pictogram` |
| El pictograma | Color, en información | `color.ink` |
| El pictograma | Color, en tensión | `color.tension` |
| El pictograma | Color, en error | `color.on-tension` |
| El texto | Familia | `font.family.work` |
| El texto | Tamaño | `font.size.body` |
| El texto | Peso | `font.weight.regular` |
| El texto | Interlineado | `font.leading.body` |
| El texto | Espacio entre palabras | `font.word-spacing.regular` |
| El texto | Color, en información y en tensión | `color.ink` |
| El texto | Color, en error | `color.on-tension` |

- **El borde ocupa su sitio en los tres tipos,** también en información, donde no hay borde. Así el texto empieza en el mismo sitio en los tres.
- **El pictograma se centra en el alto de la primera línea del texto,** y se queda arriba cuando el texto parte en más líneas.
- **El pictograma crece con la letra:** `size.pictogram` va en `rem`. El relleno, el hueco, el borde y el radio van en `px` y no crecen.
- **El texto parte en las líneas que necesite** y la caja crece hacia abajo. No se corta.
- **De día, el relleno de tensión no llega a 3:1 contra el fondo.** Por eso el error lleva el borde en `color.on-tension`. De noche ese borde no se ve, y no hace falta.
- **En el modo de alto contraste del sistema el relleno desaparece,** y el error se ve como la tensión: una caja con borde. Los distinguen el aspa y el texto. En ese modo no se cambian los colores.
- **En información el sitio del borde se guarda con relleno,** no con un borde transparente: en ese modo un borde transparente se ve.
- **En tensión, el texto va en tinta, no en el color de tensión.** Es un texto largo: el color lo llevan el borde y el pictograma.

## El pictograma

- **Llega desde fuera,** como la forma de la etiqueta de estado. Son los mismos ficheros, en `pictograms/`.
- **El error lleva siempre el aspa,** `pictograms/cross.svg`. La pone el aviso: ese tipo no admite un pictograma desde fuera.
- **No hay triángulo de alerta.**
- **Llega ya pintado, no como un nombre:** el aviso no conoce la lista.
- **Un aviso no va sin pictograma.**

## Con teclado y con lector de pantalla

- **No recibe el foco y no lo mueve.** Cuando aparece, el foco se queda donde estaba.
- **Un aviso que aparece se anuncia.** Información y tensión, en una región con `role="status"`. El error, en una región con `role="alert"`. El tipo decide el rol.
- **El aviso pinta las dos regiones,** una de cada rol, y están siempre en la página, también sin texto. Vacías no ocupan sitio: la caja, con su relleno y su borde, va dentro de la región y solo existe con texto. No se ocultan con `hidden` ni con `display: none`.
- **Quien usa el aviso lo deja puesto en su sitio desde que carga la página,** y le da o le quita el texto. No lo monta cuando aparece el mensaje: si una región nace con el texto puesto, un lector de pantalla puede no decirlo.
- **Si cambia el tipo, el texto pasa a la otra región** y la primera queda vacía. El rol de una región no cambia nunca.
- **Un aviso que ya tiene su texto cuando carga la página puede no anunciarse.** Por eso va antes del contenido al que se refiere, y se lee en su orden.
- **Cuando el texto cambia, se sustituye en la misma región.** No se apila un aviso sobre otro.
- **Quien usa el aviso puede pedir que un cambio de texto no se anuncie,** si el tipo no cambia. Es para el aviso de la última actualización, donde solo cambia la hora: ver «Leer sin cobertura», en `contract-photo/README.md`. El texto cambia igual en la pantalla, las dos regiones siguen en la página y un cambio de tipo se anuncia siempre.
- **El pictograma está oculto al lector de pantalla,** con `aria-hidden="true"`. El tipo lo dice el texto.

## Textos

- **El texto** lo pone quien usa el aviso.
- **Dice lo que le pasa a quien lo lee, nunca lo que pasa detrás.** La regla está en `docs/agents/web.md`.
- **Un error dice qué ha pasado y cómo arreglarlo.**
- **Frases cortas.** A 320 px de ancho y con el texto al 200 %, en una línea caben unas diez letras. Es un cálculo, no una medida.
- **Los textos de las capturas son de muestra.**

## Requisitos propios

- Tiene tres tipos: información, tensión y error.
- Un lector de pantalla lo anuncia cuando aparece.
- No desaparece solo.

## Lo que no hace

- No lleva una acción dentro: ni botón ni enlace.
- No lleva título.
- No se cierra a mano.
- No flota ni tapa nada: ocupa su sitio en la columna.
- No hay dos avisos en el mismo sitio.
- No es el error de un campo: ese va junto al campo, y no está diseñado.
- No lleva rojo ni verde.
- No se anima ni parpadea.

## Registro de nodos

Componente `Notice` del archivo de Penpot que dice `contract-photo/README.md`, con la propiedad `type`. Todos los nodos se llaman `Notice`: lo que distingue a cada uno es esa propiedad.

| `type` | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `info` | «Guardado a las 17:02.» | `2528b384-b0d2-8000-8009-1770b40c83e2` | ![](captures/info.light.png) | ![](captures/info.dark.png) |
| `tension` | «Quedan 2 días para la fecha límite.» | `2528b384-b0d2-8000-8009-1770b4ecca4d` | ![](captures/tension.light.png) | ![](captures/tension.dark.png) |
| `error` | «No se ha podido guardar. Lo escrito sigue aquí: vuelve a intentarlo.» | `2528b384-b0d2-8000-8009-1770b59f15ee` | ![](captures/error.light.png) | ![](captures/error.dark.png) |

| Muestra | Nombre del nodo | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| A 320 px de ancho | `A 320 px de ancho` | `2528b384-b0d2-8000-8009-17782d17e7c2` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |
| Con el texto al 200 %, a 390 px de ancho | `Con el texto al 200 %, a 390 px` | `2528b384-b0d2-8000-8009-17788c6696f2` | ![](captures/sample-200.light.png) | Falta |

- **Los nodos miden 358 px de ancho,** el de la columna en un móvil de 390 px. El ancho no es del componente.
- **La muestra a 320 px es contrato:** lleva los tres componentes, con sus tokens.
- **La muestra al 200 % es una ilustración.** El tamaño de la letra y el del pictograma están puestos a mano, al doble. No se mide nada en ella.
- **Falta la captura de noche de la muestra al 200 %.** En ese nodo, los pictogramas de información y de tensión no llevan el token de su color, y de noche se ven con el de día. El 14 de diciembre de 2026 la herramienta de diseño no guardó el arreglo. No es una captura de estado: las de los tres tipos están en los dos temas.
- **El marco de las dos muestras no es diseño:** dibuja el borde de la pantalla. El hueco entre un aviso y otro tampoco: en una página no hay dos juntos.
- **En los nodos, el borde va por fuera de la caja y no cuenta en su medida.**
- **En el nodo de información no hay borde.** El sitio que ocupa solo está en esta ficha.
- **En los nodos, el pictograma lleva un margen de 2,5 px por arriba,** que lo centra en la primera línea, y mide 20 px fijos.
