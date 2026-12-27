# Cabecera de producto

Identificador: `PageHeader`.

## Para qué sirve

Dice qué producto es y quién habla. Lleva la marca, y la marca lleva a la lista de conciertos. Va encima de la barra de página de arriba, `contract-photo/page-bar/page-bar.md`.

**La marca no está diseñada.** El nombre es «noroadie», y es definitivo (pregunta 277 del plan). El símbolo es un hueco: un cuadrado liso. El símbolo, el dibujo del logotipo y su color son la decisión D41 del plan, en el ticket #179. Hasta entonces, las capturas llevan el nombre anterior. Esta ficha fija la estructura: dónde va la cabecera, qué mide y qué partes tiene. Decidido en las preguntas 142 y 143 del plan.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La cabecera | `header` | Una fila de alto fijo, a todo el ancho de la pantalla, con la marca a la izquierda |
| La marca | `brand` | Una fila con el símbolo y, a su derecha, el nombre. Entera es un enlace |
| El símbolo | `symbol (hueco)` | Un cuadrado relleno. Es el hueco del símbolo, que no está diseñado. Tiene que aguantar solo como icono de pestaña y como pantalla de arranque |
| El nombre | `name` | El nombre del producto, en la familia de la voz de las ciudades y en el peso de la marca, para que no se confunda con un nombre de ciudad |

## Variantes

No tiene. La marca va siempre entera: el símbolo solo no se usa dentro de una pantalla.

## Estados

No tiene estados propios. La marca es un enlace, con el foco de `contract-photo/link/link.md` alrededor de la marca entera. Su historia se llama `Default`.

## Dónde aparece

| Ancho | Pantalla sin tarea en curso | Pantalla con tarea en curso |
|---|---|---|
| Móvil | Sí | No |
| Tablet | Sí | No |
| Escritorio | Sí | Sí |

- **Sin tarea en curso** son las pantallas de identificarse, «¿Quién eres?», la lista de conciertos, la página pública y la política de datos.
- **Con tarea en curso** son las demás: la hoja, añadir un concierto, la pieza, «Qué nos vale», la lista de carga y la vista del día.
- **Cada ficha de pantalla dice si la lleva.**
- **En escritorio la cabecera cruza toda la pantalla** y la marca se queda a la izquierda. La columna de `size.column` sigue centrada debajo.

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La cabecera | Alto | `size.header` |
| La cabecera | Relleno a los lados | `space.page.inline` |
| La cabecera | Fondo | `color.surface` |
| La marca | Hueco entre el símbolo y el nombre | `space.bar.gap` |
| El símbolo | Ancho y alto | `size.brand` |
| El símbolo | Radio | `radius.control` |
| El símbolo | Relleno | `color.calm` |
| El nombre | Familia | `font.family.city` |
| El nombre | Tamaño | `font.size.brand` |
| El nombre | Peso | `font.weight.brand` |
| El nombre | Color | `color.calm` |

- **El color de la marca es el de calma,** `color.calm`. Para el MVP es un azul de cartel de autovía, como solución de compromiso: se revisa con la marca, en D41.
- **La cabecera no se queda fija:** se va al bajar, como la barra de arriba.
- **No lleva línea debajo.**
- **A la derecha de la marca no hay nada.** El sitio queda libre.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **La marca es un enlace a la lista de conciertos.** Es lo primero que recibe el foco en la pantalla.
- **Su nombre accesible es el nombre del producto y adónde lleva:** «noroadie, tus conciertos».
- **El nombre del producto no es el `h1`.** El encabezado principal de la página sigue siendo el título de la barra de página.
- **El símbolo está oculto al lector de pantalla:** la marca la dice su nombre.
- **La zona de toque de la marca mide `size.target` de alto,** aunque el símbolo y el nombre midan menos.
- **La cabecera es el `header` de la página.**

## Textos

- **El nombre:** «noroadie», en minúsculas.

## Requisitos propios

- La marca tiene dos partes, y cada una se puede sustituir sin tocar la estructura: un símbolo cuadrado a la izquierda y el nombre a la derecha.
- En móvil y en tablet, una pantalla con tarea en curso no lleva cabecera: toda la altura es para la tarea.

## Lo que no hace

- No lleva menú, navegación ni el nombre de quien está identificado.
- No lleva la acción de salir: no está diseñada.
- No usa el símbolo solo.
- No fija el dibujo del símbolo ni el del logotipo: son de D41.

Si una pantalla necesita algo de esto, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la lámina «8 · La cabecera y la marca», en la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. No es un componente del fichero: cada cabecera es un tablero `header` dentro de su pantalla.

| Dónde | Ancho | Nodo de la cabecera | Nodo de la pantalla | De día | De noche |
|---|---|---|---|---|---|
| Sin tarea | Móvil, 390 px | `c2792e51-39a5-80c6-8009-197a45114179` | `c2792e51-39a5-80c6-8009-197a456e8fbf` | ![](captures/no-task-mobile.light.png) | ![](captures/no-task-mobile.dark.png) |
| Sin tarea | Tablet, 768 px | `c2792e51-39a5-80c6-8009-197a91ba0326` | `c2792e51-39a5-80c6-8009-197a9204e29f` | ![](captures/no-task-tablet.light.png) | ![](captures/no-task-tablet.dark.png) |
| Sin tarea | Escritorio, 1280 px | `c2792e51-39a5-80c6-8009-197a92b6d087` | `c2792e51-39a5-80c6-8009-197a9300d939` | ![](captures/no-task-desktop.light.png) | ![](captures/no-task-desktop.dark.png) |
| Con tarea | Móvil, 390 px | No lleva | `c2792e51-39a5-80c6-8009-197ae3eef625` | ![](captures/task-mobile.light.png) | ![](captures/task-mobile.dark.png) |
| Con tarea | Tablet, 768 px | No lleva | `c2792e51-39a5-80c6-8009-197b36112da4` | ![](captures/task-tablet.light.png) | ![](captures/task-tablet.dark.png) |
| Con tarea | Escritorio, 1280 px | Dentro de la pantalla | `c2792e51-39a5-80c6-8009-197b376e59b0` | ![](captures/task-desktop.light.png) | ![](captures/task-desktop.dark.png) |

- **Las capturas son de la pantalla entera,** para que se vea dónde va la cabecera.
- **Los nodos llevan el alto, el tamaño del símbolo y el peso del nombre como valores,** no como tokens: los tokens de esta ficha se crearon después. Los valores coinciden.
- **Las pantallas de «con tarea» son un recorte de añadir un concierto,** con una sola sección. Sus capturas llevan todavía el nombre anterior, «Crear la hoja». La pantalla entera está en `contract-photo/gig-sheet-create/gig-sheet-create.md`.
