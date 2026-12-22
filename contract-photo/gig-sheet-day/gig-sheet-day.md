# La vista del día

Identificador: `gig-sheet-day`. Es una pantalla, no un componente UI.

## Para qué sirve

Lo que se mira el día del concierto, en el orden de la urgencia: qué cargo, a qué hora pruebo y toco, adónde voy y a quién llamo. Solo se lee. Se llega desde la hoja, con «Lo que te toca».

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. El título dice lo que toca y el día. La vuelta lleva a la hoja |
| El aviso | `Notice`. Dice de cuándo son los datos: `info` si están al día o se ve lo guardado mientras llega lo nuevo, `tension` si no hay conexión, `error` si no hay nada que enseñar. Va lo primero, bajo la barra |
| Qué cargo | `Datum` de tipo `link`: las piezas, una por línea, y el enlace a la lista de carga |
| Las horas | Dos `Datum` de tipo `plain` en una fila, a partes iguales: «Pruebo a las» y «Toco a las» |
| Adónde voy | `Datum` de tipo `link`: la dirección y el enlace al mapa |
| A quién llamo | `Datum` de tipo `link`: el nombre, el teléfono y el enlace para llamar |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `full` | Con todo | Hay conexión y la hoja tiene horarios | El aviso de información y los cuatro bloques |
| `no-times` | Sin horarios | La hoja no tiene horarios todavía | Cada hora dice «Sin hora todavía», con palabras, no con un hueco ni una raya |
| `offline` | Sin conexión | No hay conexión y hay datos guardados en el teléfono | El aviso de tensión, con el pictograma de sin cobertura, dice de cuándo son los datos y que pueden haber cambiado |
| `failed` | No se ha podido cargar | No hay conexión ni nada guardado | El aviso de error y «Volver a intentarlo» |

- **El orden es el de la urgencia** y no cambia: qué cargo, las horas, adónde voy y a quién llamo. Decidido en la pregunta 141 del plan.
- **Las dos horas van en una fila.** Si no caben, con el texto al 200 % o a 320 px con un texto largo, se apilan.
- **El título ocupa dos líneas en móvil** y tres a 320 px. No se recorta.
- **Las cifras de las horas y del teléfono son de ancho fijo.**
- **«Llamar» es un enlace `tel:`,** y «Abrir en el mapa», un enlace al mapa del sistema. En escritorio siguen siendo enlaces.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. No hay barra de abajo: solo se lee |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. No hay barra de abajo: solo se lee |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. Tampoco hay barra |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **Cada dato es un término con su definición,** como dice `contract-photo/datum/datum.md`.
- **Un lector de pantalla anuncia el paso a «Sin conexión» y la vuelta,** no cada cambio de hora. Ver «Leer sin cobertura», en `contract-photo/README.md`.

## Textos

| Qué | Texto |
|---|---|
| Título | «Lo que toca el» y el día entero, con el día de la semana en minúscula: «Lo que toca el sábado 19 de diciembre» |
| Rótulos | «Qué cargo», «Pruebo a las», «Toco a las», «Adónde voy» y «A quién llamo» |
| Enlaces | «Ver la lista de carga», «Abrir en el mapa» y «Llamar» |
| Sin horario | «Sin hora todavía» |
| Aviso, al día | «Actualizado hoy a las 12:40.» Con su hora |
| Aviso, lo guardado mientras llega lo nuevo | «Actualizado ayer a las 19:10.» Con «hoy», «ayer» o el día, y su hora |
| Aviso, sin conexión | «Sin conexión. Esto es lo que había ayer a las 19:10; puede haber cambiado.» Con «hoy», «ayer» o el día, y su hora |
| Aviso si falla | «No se ha podido cargar el día. Comprueba la conexión y vuelve a intentarlo.» |
| Acción si falla | «Volver a intentarlo» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**
- **Cómo se escribe el día,** en «Leer sin cobertura», en `contract-photo/README.md`.

## Requisitos propios

- Una pantalla, una pregunta: qué cargo, adónde voy, a qué hora y a quién llamo.
- Sin conexión se enseña lo último guardado, y se dice de cuándo es.

## Lo que no hace

- No deja cambiar nada.
- No enseña las piezas que no se cargan: eso es de la lista de carga.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-day / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `full` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-19844ed4e6b2` | ![](captures/full.light.png) | ![](captures/full.dark.png) |
| `no-times` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1983c7d68cd2` | ![](captures/no-times.light.png) | ![](captures/no-times.dark.png) |
| `offline` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1983ca88f55f` | ![](captures/offline.light.png) | ![](captures/offline.dark.png) |
| `failed` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1983ccee1022` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `full` | Tablet, 768 px | `c2792e51-39a5-80c6-8009-1983f90836d5` | ![](captures/full-tablet.light.png) | ![](captures/full-tablet.dark.png) |
| `full` | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-1983fa0ec32e` | ![](captures/full-desktop.light.png) | ![](captures/full-desktop.dark.png) |
| `sample-320` | Muestra, 320 px | `03a46d67-49b0-8045-8009-19941ab3ef32` | ![](captures/sample-320.light.png) | ![](captures/sample-320.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
- **El aviso de `offline` lleva el pictograma de sin cobertura,** `pictograms/offline.svg`, en `color.tension`. El tablero se cambió en su sitio el 22 de diciembre de 2026 y conserva su identificador.
- **Las capturas `offline.*.png` son anteriores a ese cambio:** enseñan el reloj. Se vuelven a sacar al implementar la vista (pregunta 208 del plan).
- **El aviso de tensión de `offline` es una copia desligada de `Notice`:** la herramienta de diseño no deja cambiar el pictograma en una copia del componente. Al construir es el mismo aviso.
