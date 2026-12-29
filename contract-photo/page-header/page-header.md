# Cabecera de producto

Identificador: `PageHeader`.

## Para qué sirve

Dice qué producto es y quién habla. Lleva la marca, y la marca lleva a la lista de conciertos. Va encima de la barra de página de arriba, `contract-photo/page-bar/page-bar.md`.

**La marca es el logotipo,** dibujado en `contract-photo/brand/brand.md`: el nombre, «noroadie», con un mando de ampli en lugar de la primera «o». Esta ficha dice dónde va, cuánto mide y adónde lleva. Decidido en las preguntas 143 y 287 del plan.

## Anatomía

| Parte | Nombre en el nodo | Qué es |
|---|---|---|
| La cabecera | `header` | Una fila de alto fijo, a todo el ancho de la pantalla, con la marca a la izquierda |
| La marca | `brand` | El enlace. Lleva dentro el logotipo |
| El logotipo | `logo` | El dibujo de `contract-photo/brand/`: las letras y el aro, el hueco del aro y la aguja. No es texto: la web no carga su letra |

## Variantes

No tiene. Va siempre el logotipo entero: el isotipo solo no se usa dentro de una pantalla. En escritorio cambian sus medidas, no su forma.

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

## Cuánto mide

El logotipo guarda siempre su proporción: el ancho sale del alto.

| | Móvil y tablet | Escritorio, desde `size.breakpoint.desktop` |
|---|---|---|
| Alto de la cabecera | 56 px | 104 px |
| Alto del logotipo | 28 px, y 145 de ancho | 40 px, y 208 de ancho |
| Relleno a los lados | 16 px | 48 px |

- **El logotipo va centrado en el alto de la cabecera.** En escritorio le quedan 32 px arriba y 32 abajo.
- **Los 48 px de escritorio son un ajuste óptico.** El alto del logotipo se mide hasta la «d» y el mando, pero la primera letra es una «n», que empieza 16 px más abajo. Con 48 px a la izquierda, la «n» tiene el mismo blanco por arriba que por el lado; con 32 parecía descuadrada.
- **En móvil y en tablet no se hace ese ajuste:** el logotipo empieza donde empieza el texto de debajo, y moverlo rompería esa línea.

## A qué token va cada propiedad

| Parte | Propiedad | Token |
|---|---|---|
| La cabecera | Alto | `size.header`. En escritorio, `size.header-desktop` |
| La cabecera | Relleno a los lados | `space.page.inline`. En escritorio, `space.header.inline-desktop` |
| La cabecera | Fondo | `color.surface` |
| El logotipo | Alto | `size.brand`. En escritorio, `size.brand-desktop` |
| El logotipo | Las letras y el aro | `color.calm` |
| El logotipo | El hueco del aro | `color.brand-face` |
| El logotipo | La aguja | `color.brand-pointer` |

- **El color de la marca es el de calma,** `color.calm`. Es un azul de cartel de autovía.
- **`color.brand-face` y `color.brand-pointer` valen lo mismo en los dos temas:** la aguja es siempre oscura y va sobre blanco. De día, el hueco del aro es del mismo color que el fondo, así que se ve como el «sin relleno» de `contract-photo/brand/brand.md`.
- **La cabecera no se queda fija:** se va al bajar, como la barra de arriba.
- **No lleva línea debajo.**
- **A la derecha de la marca no hay nada.** El sitio queda libre.
- **Muestras a 320 px y con el texto al 200 %:** no están dibujadas. Se comprueban al construir.

## Con teclado y con lector de pantalla

- **La marca es un enlace a la lista de conciertos.** Es lo primero que recibe el foco en la pantalla.
- **Su nombre accesible es el nombre del producto y adónde lleva:** «noroadie, tus conciertos».
- **El nombre del producto no es el `h1`.** El encabezado principal de la página sigue siendo el título de la barra de página.
- **El dibujo está oculto al lector de pantalla:** la marca la dice el nombre accesible del enlace.
- **La zona de toque de la marca mide `size.target` de alto,** aunque el logotipo mida menos.
- **La cabecera es el `header` de la página.**

## Textos

No lleva texto a la vista: el nombre es un dibujo.

## Requisitos propios

- En móvil y en tablet, una pantalla con tarea en curso no lleva cabecera: toda la altura es para la tarea.

## Lo que no hace

- No lleva menú, navegación ni el nombre de quien está identificado.
- No lleva la acción de salir: no está diseñada.
- No usa el isotipo solo.
- No fija el dibujo del logotipo: es de `contract-photo/brand/brand.md`.

Si una pantalla necesita algo de esto, falta en la foto y se dice en el ticket.

## Registro de nodos

En la página «Sesión 17 · #497 · el logotipo en la cabecera», `f93b006c-42fe-80b9-8009-2be783c9ee27`, del archivo de Penpot que dice `contract-photo/README.md`. No es un componente del fichero: cada cabecera es un tablero `header` dentro de su pantalla.

| Dónde | Ancho | Nodo de la cabecera | Nodo de la pantalla | De día | De noche |
|---|---|---|---|---|---|
| Sin tarea | Móvil, 390 px | `f93b006c-42fe-80b9-8009-2be79fc5724d` | `f93b006c-42fe-80b9-8009-2be79fc57249` | ![](captures/no-task-mobile.light.png) | ![](captures/no-task-mobile.dark.png) |
| Sin tarea | Tablet, 768 px | `f93b006c-42fe-80b9-8009-2be79fc572b1` | `f93b006c-42fe-80b9-8009-2be79fc572ad` | ![](captures/no-task-tablet.light.png) | ![](captures/no-task-tablet.dark.png) |
| Sin tarea | Escritorio, 1280 px | `f93b006c-42fe-80b9-8009-2be79fc5896a` | `f93b006c-42fe-80b9-8009-2be79fc58967` | ![](captures/no-task-desktop.light.png) | ![](captures/no-task-desktop.dark.png) |
| Con tarea | Móvil, 390 px | No lleva | `f93b006c-42fe-80b9-8009-2be79fc5ccc5` | ![](captures/task-mobile.light.png) | ![](captures/task-mobile.dark.png) |
| Con tarea | Tablet, 768 px | No lleva | `f93b006c-42fe-80b9-8009-2be79fc5cd11` | ![](captures/task-tablet.light.png) | ![](captures/task-tablet.dark.png) |
| Con tarea | Escritorio, 1280 px | `f93b006c-42fe-80b9-8009-2be79fc5cd60` | `f93b006c-42fe-80b9-8009-2be79fc5cd5d` | ![](captures/task-desktop.light.png) | ![](captures/task-desktop.dark.png) |

- **Las capturas son de la pantalla entera,** para que se vea dónde va la cabecera.
- **Las pantallas son copias de «Tus conciertos» y de «Añadir un concierto»,** puestas aquí para enseñar la cabecera. Su contrato son `contract-photo/gigs/gigs.md` y `contract-photo/gig-sheet-create/gig-sheet-create.md`.
- **Las capturas de noche salen de las copias de la lámina 3,** que llevan los colores fijos y no son contrato.
- **El alto de la cabecera y el del logotipo son valores en los nodos,** no tokens. Coinciden con los de su token.
- **En las demás pantallas del fichero la cabecera lleva todavía la marca anterior,** con el nombre «bookliner». Vale lo que dice esta ficha.
