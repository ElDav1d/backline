# La lista de carga

Identificador: `gig-sheet-load-list`. Es una pantalla, no un componente UI.

## Para qué sirve

Lo que una banda mete en la furgoneta y lo que no. Solo se lee.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la hoja |
| La banda | `Select`, «De qué banda». Llega con la banda de quien mira |
| «Cargáis» | Un título de sección y una `ListRow` de tipo `plain` por pieza que la banda trae, con la etiqueta «Viaja» |
| «No cargáis» | Un título de sección y una `ListRow` de tipo `plain` por pieza que pone otro, con la etiqueta «Cubierta» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `with-pieces` | Con piezas | La banda carga algo | Primero lo que se carga; después lo que no, para que nadie lo cargue por si acaso |
| `nothing` | Nada que cargar | Todo lo pone otra banda o la sala | Bajo «Cargáis», una frase. Lo que no se carga sigue a la vista |
| `no-pieces` | La hoja no tiene piezas | La hoja está vacía | Una frase que dice qué pasará |
| `failed` | No se ha podido cargar | La lista no llega | El aviso de error y «Volver a intentarlo» |

- **«Viaja» y «Cubierta» van en `color.calm`,** como en la hoja.
- **Una pieza sin cubrir no sale en esta lista:** nadie la carga todavía.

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
- **«Cargáis» y «No cargáis» son dos listas,** cada una con su título.
- **Al cambiar de banda, la lista cambia sin recargar la página** y un lector de pantalla lo anuncia.

## Textos

| Qué | Texto |
|---|---|
| Título | «Lista de carga» |
| Selector | «De qué banda» |
| Secciones | «Cargáis» y «No cargáis» |
| Dato de una pieza | «Traéis el vuestro», «Lo ponéis para todo el cartel», «La pone» y la banda, o «Lo pone la sala» |
| Nada que cargar | «Nada. Todo lo que usáis lo pone otra banda o la sala.» |
| Sin piezas | «La hoja todavía no tiene piezas. Cuando las tenga, aquí verás lo que os toca cargar.» |
| Aviso si falla | «No se ha podido cargar la lista. Comprueba la conexión y vuelve a intentarlo.» |
| Acción si falla | «Volver a intentarlo» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Lo que se carga va antes que lo que no.

## Lo que no hace

- No deja marcar una pieza como cargada.
- No se imprime ni se exporta.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `gig-sheet-load-list / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `with-pieces` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-1981c1ce1920` | ![](captures/with-pieces.light.png) | ![](captures/with-pieces.dark.png) |
| `nothing` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-19820ffd24bb` | ![](captures/nothing.light.png) | ![](captures/nothing.dark.png) |
| `no-pieces` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198210b610e7` | ![](captures/no-pieces.light.png) | ![](captures/no-pieces.dark.png) |
| `failed` | Móvil, 390 px | `c2792e51-39a5-80c6-8009-198211455028` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `with-pieces` | Tablet, 768 px | `c2792e51-39a5-80c6-8009-19823cd21c4d` | ![](captures/with-pieces-tablet.light.png) | ![](captures/with-pieces-tablet.dark.png) |
| `with-pieces` | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-19823e939ea6` | ![](captures/with-pieces-desktop.light.png) | ![](captures/with-pieces-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
