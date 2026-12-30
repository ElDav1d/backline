# La foto del contrato

Lo que queda en el repositorio de cada cosa diseñada. Qué es y cómo se construye desde ella está en `docs/agents/contract-photo.md`.

## Qué hay aquí

| Qué | Dónde |
|---|---|
| Los tokens | `tokens.json` |
| Las fuentes | `fonts/` |
| El botón | `button/button.md` y `button/captures/` |
| El enlace | `link/link.md` y `link/captures/` |
| El texto y la estructura de página | `text/text.md` y `text/captures/` |
| La etiqueta de estado | `status-label/status-label.md` y `status-label/captures/` |
| El aviso | `notice/notice.md` y `notice/captures/` |
| La fila de lista | `list-row/list-row.md` y `list-row/captures/` |
| El dato con su rótulo | `datum/datum.md` y `datum/captures/` |
| El campo de texto | `text-field/text-field.md` y `text-field/captures/` |
| El selector | `select/select.md` y `select/captures/` |
| La opción | `option/option.md` y `option/captures/` |
| La fecha y la hora | `date-time/date-time.md` y `date-time/captures/` |
| La barra de página | `page-bar/page-bar.md` y `page-bar/captures/` |
| El desplegable | `disclosure/disclosure.md` y `disclosure/captures/` |
| La cabecera de producto | `page-header/page-header.md` y `page-header/captures/` |
| Los pictogramas | `pictograms/` |
| La marca: el logotipo y el isotipo | `brand/brand.md` y los SVG de `brand/` |
| Los iconos: el de pestaña y el de la aplicación | `app-icons/app-icons.md` y los ficheros de `app-icons/` |

Y las pantallas, cada una con su ficha y sus capturas:

| Pantalla | Dónde |
|---|---|
| Identificarse: pedir el correo | `identify-email/` |
| Identificarse: escribir el código | `identify-code/` |
| Identificarse: entrar con el enlace | `identify-link/` |
| Tus conciertos | `gigs/` |
| Añadir un concierto | `gig-sheet-create/` |
| ¿Quién eres? | `gig-sheet-who/` |
| La hoja del concierto | `gig-sheet/` |
| La pieza | `gig-sheet-piece/` |
| Qué nos vale | `gig-sheet-choices/` |
| La lista de carga | `gig-sheet-load-list/` |
| La vista del día | `gig-sheet-day/` |
| Publicar un «se busca» | `wanted-publish/` |
| El «se busca», visto por quien organiza | `wanted/` |
| Cambiar la fecha límite o el plan B | `wanted-edit/` |
| Confirmar el cierre de un «se busca» | `wanted-close/` |
| La página pública del «se busca» | `wanted-public/` |
| Responder | `reply/` |
| Respuesta enviada | `reply-sent/` |
| El detalle de una respuesta, para elegirla | `reply-detail/` |
| Retirar la elección | `reply-withdraw/` |
| Aceptar el trato | `deal-accept/` |
| No puedo llevarla: confirmar | `deal-decline/` |
| La página del trato, hasta el día del concierto | `deal/` |
| La página del trato, desde el día siguiente: marcar el resultado | `deal-outcome/` |
| Fijar los horarios y reconfirmar | `deal-times/` |
| Cancelar el trato | `deal-cancel/` |
| La política de datos | `data-policy/` |

Y los correos del trato, que no son una pantalla: `deal-emails/`. **No tienen capturas ni manifiesto de capturas:** el contrato es el texto de su ficha, y no hay diseño de interfaz. Decidido en la pregunta 199.

Y una imagen, la tarjeta que se ve al compartir el enlace de un «se busca»: `wanted-card/`. Tiene una sola captura, `default.png`, porque no tiene temas.

Cada captura se llama `<variante>-<estado>.<tema>.png`, o `<estado>.<tema>.png` si el componente no tiene variantes. Las del texto se llaman `<estilo>.<tema>.png`, y las de sus dos páginas de muestra, `page-320.<tema>.png` y `page-200.<tema>.png`. Las muestras de un componente a 320 px de ancho y con el texto al 200 % se llaman `sample-320.<tema>.png` y `sample-200.<tema>.png`. La de la fila de lista pulsada, `sample-pressed.<tema>.png`. Los temas son `light`, el de día, y `dark`, el de noche.

Las capturas de la etiqueta de estado, el aviso, la fila de lista y el dato son cada nodo exportado desde Penpot, puesto sobre el color de fondo de su tema. Las de los componentes llevan 16 px de margen; las de las muestras, ninguno.

Las capturas del campo de texto, el selector, la opción, la fecha y la hora y la barra de página son cada nodo dentro de un marco con el fondo de su tema y 16 px de margen.

Las capturas de una pantalla se llaman `<estado>.<tema>.png`. Son del ancho de móvil, 390 px. Las de los otros dos anchos añaden `-tablet`, de 768 px, o `-desktop`, de 1280 px, al estado. Las muestras a 320 px se llaman `sample-320.<tema>.png`. Cada una es el tablero de la pantalla exportado desde Penpot, sin margen.

**En las capturas de una pantalla no sale la línea que separa una fila de lista de la siguiente,** ni de día ni de noche. Es un fallo del exportador de Penpot con ese borde, no del diseño: el nodo la lleva, en `color.ink`, y las capturas de `list-row/` la enseñan, menos la de la fila sin etiqueta. La línea es contrato en los dos temas.

## Una pantalla en tres anchos

- **Hay un solo punto de corte:** `size.breakpoint.desktop`, 1024 px. Por debajo, la columna ocupa todo el ancho y las acciones van en la barra de abajo, fija, apiladas si son dos, con la principal arriba. Desde ahí, la columna mide `size.column`, 576 px, va centrada, no hay barra de abajo y las acciones van bajo el contenido, a la izquierda, la principal primero.
- **Ninguna pantalla cambia de estructura** de un ancho a otro.
- **Un punto de corte no se puede leer de una propiedad de CSS dentro de una consulta de medios:** `size.breakpoint.desktop` está en el fichero para que el valor tenga un solo sitio, y se escribe en la consulta como número.
- **Cada ficha de pantalla** dice qué lleva en cada ancho. Está decidido en «Los tres anchos», en `docs/discovery/05-plan.md`.

## Leer sin cobertura

Un solo aviso, `Notice`, igual en las cuatro pantallas que se leen sin cobertura: la hoja (`gig-sheet`), la vista del día (`gig-sheet-day`), la lista de carga (`gig-sheet-load-list`) y el trato (`deal`), con su resultado (`deal-outcome`). Decidido en las preguntas 226 a 231 del plan.

| Qué pasa | Tipo | Texto |
|---|---|---|
| Los datos acaban de llegar | `info` | «Actualizado hoy a las 12:40.» |
| Se ve lo guardado mientras llega lo nuevo | `info` | «Actualizado ayer a las 19:10.» Con «hoy», «ayer» o el día |
| No hay conexión y hay algo guardado | `tension` | «Sin conexión. Esto es lo que había ayer a las 19:10; puede haber cambiado.» Con «hoy», «ayer» o el día |
| No hay conexión ni nada guardado | `error` | El «No se ha podido cargar» que ya tiene cada pantalla. No cambia |

- **El día** es «hoy», «ayer» o, si es anterior, la fecha sin el día de la semana: «Actualizado el 17 de diciembre a las 19:10.» y «Sin conexión. Esto es lo que había el 17 de diciembre a las 19:10; puede haber cambiado.»
- **El aviso va siempre arriba, también con conexión:** lo primero, bajo la barra. Debajo, hasta lo siguiente, `space.page.gap`.
- **El de tensión lleva el pictograma de sin cobertura,** `pictograms/offline.svg`, en `color.tension`. El de información lleva el visto, `pictograms/check.svg`.
- **Sin conexión, el resto de la pantalla no cambia.** Las acciones siguen. Qué pasa al pulsarlas es del #79.
- **Al pasar de información a tensión, la caja y el texto empiezan en el mismo sitio,** y el aviso crece hacia abajo con su texto. Lo de debajo baja: está aceptado (pregunta 229).
- **Lo que mide en los tableros:** a 390 px, 50 px en información y 100 px en tensión, que son tres líneas. En tablet, 50 px los dos. En escritorio, 75 px en tensión. «Actualizado el 17 de diciembre a las 19:10.» parte en dos líneas a 390 px.
- **En escritorio,** en la hoja, la lista de carga y el trato, ocupa la columna de 576 px, bajo la cabecera y la barra. En tablet, igual que en móvil.
- **Un lector de pantalla anuncia el paso a «Sin conexión» y la vuelta,** no cada cambio de hora. Cuando cambia el tipo, se anuncia el texto entero del aviso. Cuando solo cambia la hora, el texto cambia en la pantalla y no se anuncia: lo permite `contract-photo/notice/notice.md`.
- **Los casos de la tabla están dibujados sueltos** en la lámina «1 · El aviso de la última actualización (aprobado)», `a8eafb66-84d8-80e0-8009-21cb848cc61b`, de la página de la sesión de diseño 12.

**Guardar sin conexión.** Cuando se sabe que no hay conexión, el aviso de error que ya tiene cada formulario dice «Sin conexión. Lo escrito sigue aquí: guárdalo cuando vuelva la conexión.», en lugar de «No se ha podido guardar…». Es el mismo texto en todos, lo escrito no se pierde y no tiene tableros nuevos. Lo construye el #79. Decidido en las preguntas 227 y 228.

## De dónde sale

Del archivo de Penpot «Sistema de diseño».

| Qué | Identificador |
|---|---|
| El archivo | `91105550-651e-80c4-8009-144fe08d7589` |
| La página | `91105550-651e-80c4-8009-144fe08d758a` |
| La página de la sesión de diseño 3 | `19d0d958-8dfb-80ae-8009-186027a6d08c` |
| La página de la sesión de diseño 4, la de las pantallas | `19d0d958-8dfb-80ae-8009-18a79594153e` |
| La página de la sesión de diseño 5, la del «se busca» | `03a46d67-49b0-8045-8009-19a89d5d1e3a` |
| La página de la sesión de diseño 6, «Sesión 6 · #57 · el trato» | `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed` |
| La página de la sesión de diseño 12, «Sesión 12 · #60 · leer sin cobertura» | `a8eafb66-84d8-80e0-8009-21c78d69cf6d` |
| La página de la sesión de diseño 13, «Sesión 13 · #193 · la lista de conciertos» | `eceb016d-9f7f-8037-8009-22f4e75f71cf` |
| La página de la sesión de diseño 14, «Sesión 14 · #384 · los textos del trato» | `eceb016d-9f7f-8037-8009-2437dfa9bce4` |
| La página de la sesión de diseño 15, «Sesión 15 · #418 · la política de datos» | `8603e8a8-9aba-808f-8009-26dc0f72ca08` |
| La página de la sesión de diseño 17, «Sesión 17 · #497 · el logotipo en la cabecera» | `f93b006c-42fe-80b9-8009-2be783c9ee27` |
| La página de la sesión de diseño 18, «Sesión 18 · #499 · la marca en la tarjeta compartida» | `f93b006c-42fe-80b9-8009-2c0323edcd46` |
| La página de la sesión de diseño 19, «Sesión 19 · #498 · el icono de pestaña» | `f93b006c-42fe-80b9-8009-2cc607f3f173` |
| La página de la sesión de diseño 20, «Sesión 20 · #379 · el icono de la aplicación» | `f93b006c-42fe-80b9-8009-2cc635ac4a47` |

Cada ficha registra sus nodos, y dice en qué página están. Los del campo de texto, el selector, la opción, la fecha y la hora, la barra de página y los seis pictogramas nuevos están en la página de la sesión de diseño 3; los demás, en la primera. Los de las pantallas, en la página de la sesión de diseño 4. Los de la cabecera de producto, en la de la sesión de diseño 17. El de la tarjeta del «se busca», en la de la sesión de diseño 18. Los de los iconos, en las de las sesiones de diseño 19 y 20. Los demás del «se busca», los dos estados nuevos de la pieza, el botón de peligro, el título grande y la fila sin etiqueta, en la de la sesión de diseño 5. Los del trato, es decir, las pantallas de `reply-detail/`, `reply-withdraw/`, `deal-accept/`, `deal-decline/`, `deal/`, `deal-outcome/`, `deal-times/` y `deal-cancel/`, las tarjetas de los correos de `deal-emails/` y los seis tableros del desplegable están en la página de la sesión de diseño 6. Los tres nodos nuevos de la fecha y la hora (`date` con `error`, y `time` con `empty` y con `error`, preguntas 190 y 198) están en la página de la sesión de diseño 3, dentro del contenedor `DateTime`. Los estados que cambiaron o nacieron en el #384, de `deal/`, `deal-times/`, `deal-outcome/` y `deal-emails/`, están en la página de la sesión de diseño 14. Solo esos nodos son contrato.

Los de `identify-code/`, menos uno, están en la página de la sesión de diseño 5, `03a46d67-49b0-8045-8009-19a89d5d1e3a`: se volvieron a dibujar allí.

Los de `gigs/` están en la página de la sesión de diseño 13, menos los de `with-gigs`.

En la página de la sesión de diseño 15 están los de `data-policy/` y los que se redibujaron con el enlace a la política: `with-gigs` de `gigs/`, `filled` de `identify-email/`, `reply/`, `gig-sheet-create/` y `gig-sheet-who/`, y `open` de `deal-accept/`.

Los nueve tableros `offline` de `gig-sheet/`, `gig-sheet-load-list/` y `deal/` están en la página de la sesión de diseño 12.

- **El aviso de tensión de esos nueve tableros y el de `gig-sheet-day / offline` es una copia desligada de `Notice`:** la herramienta de diseño no deja cambiar el pictograma en una copia del componente. Al construir es el mismo aviso.
- **Las dos pantallas `muestra / gig-sheet-day / …`** de la lámina 1 de esa página no son contrato.

## Los tokens

Son dos capas y dos temas.

- **La capa primitiva** guarda los valores.
- **La capa semántica** dice para qué sirve cada uno, y apunta a la primitiva. Es lo único que usa un componente UI.
- **Cada tema lleva todos sus tokens semánticos.** Los que no son de color valen lo mismo en los dos.

En Penpot los valores son números sin unidad. Al pasarlos al fichero:

| En Penpot | En el fichero |
|---|---|
| Un espacio, un tamaño, un radio o un grosor de borde | En `px` |
| Un tamaño de letra | En `rem`, a 16 px por `rem` |
| El tamaño de un pictograma | En `rem`, a 16 px por `rem`: crece con la letra |
| Un color | En hexadecimal, en minúsculas |
| Un peso o un interlineado | El número, sin unidad |
| Un espacio entre palabras | En `em`. Es lo que se le resta al espacio de la fuente |

## El contraste, medido

El mínimo es 7:1 en el texto y 3:1 en las formas. Medido con la fórmula de WCAG 2.2 sobre los valores de `tokens.json`.

| Pareja | De día | De noche |
|---|---|---|
| `color.ink` sobre `color.surface` | 16,38:1 | 16,38:1 |
| `color.tension` sobre `color.surface` | 7,26:1 | 8,93:1 |
| `color.on-tension` sobre `color.tension-fill` | 8,93:1 | 8,93:1 |
| `color.tension-fill` junto a `color.surface` | 1,83:1 | 8,93:1 |
| `color.placeholder` sobre `color.surface` | 7,45:1 | 7,45:1 |
| `color.calm` sobre `color.surface` | 7,64:1 | 8,06:1 |
| `color.inverse.calm` sobre `color.inverse.surface` | 8,06:1 | 7,64:1 |
| `color.on-danger` sobre `color.danger-fill` | 7,53:1 | 7,28:1 |
| `color.danger-fill` junto a `color.surface` | 7,53:1 | 7,28:1 |
| `color.disabled` sobre `color.surface` | 3,32:1 | 4,93:1 |
| `color.disabled` junto a `color.ink` | 4,93:1 | 3,32:1 |
| `color.inverse.ink` sobre `color.inverse.surface` | 16,38:1 | 16,38:1 |
| `color.inverse.tension` sobre `color.inverse.surface` | 8,93:1 | 7,26:1 |
| `color.tension-fill` junto a `color.inverse.surface` | 8,93:1 | 1,83:1 |

De día, el relleno de tensión no llega a 3:1 contra el fondo. Por eso una forma rellena de tensión lleva siempre un borde de `color.on-tension`, que contra el fondo está a 16,38:1. De noche ese borde no se ve, y no hace falta.

`color.calm` es el color de calma: dice «resuelto», en oposición al de tensión, y es también el de la marca. Lo llevan la palabra y el pictograma de «Cubierta» y de «Viaja», y la marca de la cabecera de producto. Tiene un valor por tema, porque el azul de día sobre el fondo de noche se queda en 2,14:1. Es un azul de cartel de autovía.

`color.brand-face` y `color.brand-pointer` son el hueco y la aguja del mando del logotipo, y solo los lleva la cabecera. Valen lo mismo en los dos temas. La aguja sobre el hueco está a 16,38:1.

`color.danger-fill` es el color de peligro, un rojo con un valor por tema, y `color.on-danger`, el del texto que va encima. Solo los lleva el botón que confirma algo que no se puede deshacer: sus reglas están en `button/button.md`.

`color.placeholder` es la tinta al 75 %. Lo usa el texto de ejemplo de un campo vacío, y cumple el mínimo de 7:1 de un texto en los dos temas.

Los cuatro tokens `color.inverse.*` son los colores del otro tema. Los usa lo que se pinta invertido, como la fila de lista pulsada, y por eso sus contrastes son los del tema contrario. Los otros tres colores valen lo mismo en los dos temas y no tienen inverso. Una forma rellena de tensión sobre `color.inverse.surface` lleva el mismo borde de `color.on-tension`, que aquí es el que hace falta de noche.

`color.disabled` es la tinta al 50 %, que da el mismo valor en los dos temas. Como texto no llega a 7:1: es la única excepción, y solo la usa un control deshabilitado, al que WCAG no le pide contraste. Como forma pasa de 3:1 contra el fondo y contra la tinta, y esa mezcla es la única que lo consigue en los dos temas a la vez.

## Los pictogramas

| Pictograma | Fichero | Quién lo usa |
|---|---|---|
| Visto | `pictograms/check.svg` | La etiqueta de estado y el aviso |
| Furgoneta | `pictograms/van.svg` | La etiqueta de estado y el aviso |
| Megáfono | `pictograms/megaphone.svg` | La etiqueta de estado y el aviso |
| Reloj | `pictograms/clock.svg` | La etiqueta de estado y el aviso |
| Visto en círculo | `pictograms/check-disc.svg` | La etiqueta de estado y el aviso |
| Aspa | `pictograms/cross.svg` | La etiqueta de estado y el aviso |
| Raya | `pictograms/dash.svg` | La etiqueta de estado y el aviso |
| Flecha | `pictograms/chevron.svg` | La fila de lista y el selector, girada 90° hacia abajo |
| Volver | `pictograms/back.svg` | La barra de página |
| Añadir | `pictograms/add.svg` | Todavía ninguno: lo pedirá una pantalla |
| Compartir | `pictograms/share.svg` | Todavía ninguno |
| Llamar | `pictograms/call.svg` | Todavía ninguno: el dato con su rótulo dejó sitio para él |
| Dirección | `pictograms/address.svg` | Todavía ninguno: el dato con su rótulo dejó sitio para él |
| Sin cobertura | `pictograms/offline.svg` | El aviso de tensión de sin conexión |

- **Son propios.** Trazos de 2 px en una rejilla de 20 px. En un trazo abierto, los extremos y las esquinas son redondos. En una forma cerrada, el trazo va por dentro y las esquinas son vivas. El visto, el aspa y la raya van a 2,5 px. El visto en círculo y las ruedas de la furgoneta son formas rellenas.
- **Cada fichero sale de su nodo:** lleva su misma geometría.
- **Toman el color del texto que acompañan:** los ficheros pintan con `currentColor`.
- **Miden `size.pictogram`,** que va en `rem` y crece con la letra.
- **Van siempre con su texto,** y ocultos al lector de pantalla.
- **Los nodos de cada uno** están en la ficha de la etiqueta de estado, y el de la flecha, en la de la fila de lista.
- **Los seis nuevos** llevan trazo de 2 px. En «llamar», los dos extremos del auricular son trazos de 3,6 px. Los puntos de «compartir», el punto de «dirección» y las barras de «sin cobertura» son formas rellenas. «Compartir» son tres puntos unidos, y «sin cobertura», tres barras tachadas.
- **Los nodos de los seis nuevos** están en la página de la sesión de diseño 3, en la lámina «7 · Pictogramas · nodos del contrato», con el token `color.ink`: volver, `19d0d958-8dfb-80ae-8009-1898d803f55f`; añadir, `19d0d958-8dfb-80ae-8009-1898d81bce0f`; compartir, `19d0d958-8dfb-80ae-8009-1898d82cd739`; llamar, `19d0d958-8dfb-80ae-8009-1898d85ccf62`; dirección, `19d0d958-8dfb-80ae-8009-1898d87be73b`; sin cobertura, `19d0d958-8dfb-80ae-8009-1898d8979c3e`.
- **La flecha del selector** es `chevron.svg` girada 90°: no hay fichero nuevo.

## Las fuentes

| Familia | Para qué | Fichero | Peso | Tamaño |
|---|---|---|---|---|
| Atkinson Hyperlegible Next, versión 2.001 | La voz de trabajo: todo | `fonts/atkinson-hyperlegible-next.woff2` | De 200 a 800, en un solo fichero | 32 KB |
| Barlow Condensed, versión 1.408 | La voz de las ciudades: solo en tamaños grandes | `fonts/barlow-condensed-700.woff2` | 700 | 20 KB |
| Barlow Condensed, versión 1.408 | El nombre del producto, en la cabecera | `fonts/barlow-condensed-500.woff2` | 500 | 19 KB |

- **Son libres.** Las dos familias llevan la licencia SIL Open Font License 1.1, que está junto a cada fichero.
- **Salen de los ficheros originales** del repositorio de Google Fonts, recortados a los caracteres que escriben el castellano, el catalán, el gallego y el euskera, más el euro y el ohmio.
- **Penpot pinta las mismas familias** desde su catálogo de Google Fonts. No se ha comprobado que sean los mismos ficheros byte a byte.
- **Atkinson es una fuente variable.** Se declara con su rango de pesos, de 200 a 800. Sin el rango, el navegador imita la negrita en vez de usar la del fichero.
- **Las cifras de ancho fijo son opcionales en las dos.** Los ficheros las llevan, y se activan con `font-variant-numeric: tabular-nums`. Penpot no las activa: en una captura con cifras, su ancho puede no coincidir con el del navegador.
- **El espacio entre palabras de la voz de trabajo va reducido.** El de la fuente mide 0,28 em. Con `font.word-spacing.regular` queda en 0,25 em en el peso normal, y con `font.word-spacing.strong`, en 0,20 em en negrita y en los títulos. Se aplica con `word-spacing`. Penpot no tiene esa propiedad: en sus nodos está imitado a mano, con el espaciado del carácter de espacio.

Cómo se recortó cada una, con `pyftsubset` de fontTools:

```sh
pyftsubset <original>.ttf \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+20AC,U+03A9,U+2212,U+00D7" \
  --layout-features=kern,liga,tnum,lnum,case,locl,ccmp,mark,mkmk,calt \
  --flavor=woff2
```
