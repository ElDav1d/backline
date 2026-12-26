# Texto y estructura de página

## Para qué sirve

Son los estilos de texto del producto y los espacios que ordenan una página. Todo lo que se lee sale de aquí. Un componente UI que lleva texto usa estos mismos tokens.

## Las dos voces

| Voz | Token | Familia | Dónde se usa |
|---|---|---|---|
| La de trabajo | `font.family.work` | Atkinson Hyperlegible Next | En todo |
| La de las ciudades | `font.family.city` | Barlow Condensed | Solo en el nombre de una ciudad, y solo en el estilo `city` |

## Los estilos

No tienen variantes ni estados.

| Estilo | Identificador | Para qué |
|---|---|---|
| Título de página | `heading` | El título de la página. Hay uno por página |
| Título grande | `display` | Lo que da nombre a una página pública: la pieza que se busca. Forma parte del título de la página, no lo sustituye |
| Título de sección | `subheading` | El título de un bloque dentro de la página |
| Texto | `body` | Todo lo demás |
| Texto fuerte | `strong` | Lo que importa más dentro de un texto, y un rótulo corto, como una fecha |
| Ciudad | `city` | El nombre de una ciudad |

## A qué token va cada propiedad

| Estilo | Familia | Tamaño | Peso | Interlineado | Espacio entre palabras |
|---|---|---|---|---|---|
| `heading` | `font.family.work` | `font.size.heading` | `font.weight.strong` | `font.leading.heading` | `font.word-spacing.strong` |
| `display` | `font.family.work` | `font.size.display` | `font.weight.strong` | `font.leading.heading` | `font.word-spacing.strong` |
| `subheading` | `font.family.work` | `font.size.subheading` | `font.weight.strong` | `font.leading.heading` | `font.word-spacing.strong` |
| `body` | `font.family.work` | `font.size.body` | `font.weight.regular` | `font.leading.body` | `font.word-spacing.regular` |
| `strong` | `font.family.work` | `font.size.body` | `font.weight.strong` | `font.leading.body` | `font.word-spacing.strong` |
| `city` | `font.family.city` | `font.size.city` | `font.weight.strong` | `font.leading.city` | El de la fuente |

- **El color es `color.ink` sobre `color.surface`** en todos.
- **No hay un tamaño menor que el del texto.** Nada se escribe por debajo de `font.size.body`.
- **La voz de las ciudades no se usa por debajo de `font.size.city`.**
- **En `display`, una palabra que no cabe en una línea se parte con guion,** con `hyphens: auto`. A 320 px pasa con «Amplificador».
- **Los tamaños van en `rem`:** crecen con el tamaño de letra que el usuario tenga puesto.
- **El interlineado no lleva unidad:** crece con el tamaño de la letra.
- **El espacio entre palabras** se aplica con `word-spacing`, y es lo que se le resta al espacio de la fuente. Sigue al peso: `font.word-spacing.strong` en la negrita y en los títulos, y `font.word-spacing.regular` en el peso normal.

## Las cifras y las unidades

- **Las cifras de horas, medidas e importes son de ancho fijo,** en las dos voces. Se activan con `font-variant-numeric: tabular-nums`, una vez y para todo el texto.
- **Una cifra y su unidad no se separan** al partir la línea. Entre las dos va un espacio de no separación, el carácter U+00A0: «40,00 €», «500 W», «4 Ω».
- **El ohmio es la letra omega, U+03A9.** El signo de ohmio, U+2126, no está en los ficheros de las fuentes.

## La estructura de página

| Qué | Token |
|---|---|
| El margen a los lados de la página | `space.page.inline` |
| El espacio entre un bloque y el siguiente | `space.page.gap` |
| El espacio entre un título y su texto, y entre párrafos | `space.text.gap` |

- **La página es una columna.** Un bloque es un título con lo que va debajo de él.
- **A 320 px de ancho todo se lee y se usa** sin desplazarse en horizontal.
- **Con el texto al 200 % todo se lee.** El texto parte en más líneas y la página crece hacia abajo. Ningún texto se corta, se encoge ni se tapa: nada que lleve texto tiene un alto fijo.
- **Los espacios de estructura no crecen con el tamaño de la letra.** Van en `px`. El interlineado y el espacio entre palabras sí crecen con ella.
- **El tamaño de letra de la raíz no se fija en `px`.** Si se fija, los `rem` dejan de seguir el tamaño que el usuario tiene puesto.
- **Si el usuario cambia el espaciado del texto, nada se pierde ni se tapa.** Es el criterio 1.4.12 de WCAG: interlineado de 1,5, 2 em entre párrafos, 0,12 em entre letras y 0,16 em entre palabras. Ninguna de esas propiedades lleva `!important`.
- **Una palabra que no cabe en la línea se parte,** con `overflow-wrap: anywhere`. No se sale de la página. `break-word` no basta dentro de una fila o de una rejilla, donde la palabra seguiría ensanchando su caja.

## Con teclado y con lector de pantalla

- **El título de página es el `h1`,** y hay uno por página. El título de sección es un `h2`. No se salta de nivel.
- **El texto fuerte es un `strong`** cuando marca lo que importa más. Un rótulo corto que solo va en negrita no lo es.
- **El `strong` fija su peso con `font.weight.strong`.** El peso que le da el navegador es relativo al de su padre, y dentro de un título pasaría de 700.
- **El estilo `city` no cambia lo que se anuncia:** el nombre de la ciudad es texto, en el elemento que le toque por su sitio en la página.
- **La página dice su idioma,** con el atributo `lang`. Un nombre propio, como el de una ciudad, no lleva un `lang` aparte.

## Textos

Los textos de las capturas son de muestra.

## Requisitos propios

- Las dos voces tipográficas están disponibles, y la segunda solo en tamaños grandes.
- Las cifras de horas, medidas e importes son de ancho fijo.
- Todo se lee con el texto al 200 % y a 320 px de ancho.

## Lo que no hace

- No tiene más niveles de título que dos.
- No tiene cursiva.
- No lleva el color de tensión.
- No define listas, tablas ni citas: no están diseñadas. La excepción son las dos listas de `contract-photo/data-policy/data-policy.md`, que valen para esa pantalla.
- No define el ancho de la columna en una pantalla ancha: no está diseñado.

Si una pantalla necesita algo de esto, falta en la foto y se dice en el ticket.

## Registro de nodos

No son componentes: son nodos de texto y dos tableros de la lámina «3 · Texto y estructura de página (decidido)», en el archivo de Penpot que dice `contract-photo/README.md`. Cada nodo se reconoce por su texto de muestra. El de `display` está en la página de la sesión de diseño 5, `03a46d67-49b0-8045-8009-19a89d5d1e3a`.

| Estilo | Texto de muestra | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `heading` | «Hoja del concierto» | `ca632bcd-c996-8084-8009-147b46fa0b24` | ![](captures/heading.light.png) | ![](captures/heading.dark.png) |
| `display` | «Pantalla de bajo» | `1a083b3a-2ed7-8051-8009-1a02740ae73f` | ![](captures/display.light.png) | ![](captures/display.dark.png) |
| `subheading` | «Lo que falta» | `ca632bcd-c996-8084-8009-147b47e60ed4` | ![](captures/subheading.light.png) | ![](captures/subheading.dark.png) |
| `body` | «Prueba de sonido a las 17:00.» | `ca632bcd-c996-8084-8009-147b48db7845` | ![](captures/body.light.png) | ![](captures/body.dark.png) |
| `strong` | «Cabezal de 500 W a 4 Ω.» | `ca632bcd-c996-8084-8009-147b49b6fce2` | ![](captures/strong.light.png) | ![](captures/strong.dark.png) |
| `city` | «Vitoria-Gasteiz» | `ca632bcd-c996-8084-8009-147b4a9175be` | ![](captures/city.light.png) | ![](captures/city.dark.png) |

| Página de muestra | Nombre del nodo | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| A 320 px de ancho | `A 320 px de ancho` | `ca632bcd-c996-8084-8009-147b4d063cb1` | ![](captures/page-320.light.png) | ![](captures/page-320.dark.png) |
| Con el texto al 200 %, a 390 px de ancho | `Con el texto al 200 %, a 390 px` | `ca632bcd-c996-8084-8009-147b541d75f4` | ![](captures/page-200.light.png) | ![](captures/page-200.dark.png) |

- **La página a 320 px es contrato:** sus rellenos y sus espacios están enlazados a los tokens de estructura.
- **La página al 200 % es una ilustración.** Sus tamaños están puestos a mano, al doble, para ver cómo parte el texto. No se mide nada en ella.
- **El marco de las dos páginas de muestra no es diseño:** dibuja el borde de la pantalla.
- **En los nodos, el interlineado y el espacio entre palabras son valores fijos,** iguales a los de sus tokens. Penpot no los enlaza.
- **Penpot no pinta las cifras de ancho fijo ni parte una palabra larga.** Esas dos reglas solo están en esta ficha.
