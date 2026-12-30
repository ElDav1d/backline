# Los iconos

Identificador: `app-icons`. Son dibujos, no un componente UI: el icono de la pestaña del navegador y el de la aplicación instalada en el móvil. Los dos salen del isotipo, `contract-photo/brand/brand.md`.

## Para qué sirve

- **El de pestaña** encuentra la de noroadie entre varias abiertas, en los marcadores y en el historial.
- **El de la aplicación** es lo que se toca en la pantalla de inicio para abrir la hoja el día del concierto.

## Las piezas

| Pieza | Fichero | Cuándo |
|---|---|---|
| El icono de pestaña | `tab-icon.svg` | En el navegador que admite un icono en SVG |
| Su imagen fija | `tab-icon-32.png` | En el que no, como Safari |
| El icono de la aplicación | `app-icon-512.png` y `app-icon-192.png` | En Android, enteros y como recortables (`maskable`) |
| El mismo, para el iPhone | `app-icon-180.png` | Al añadir la web a la pantalla de inicio |
| El dibujo del que salen los tres | `app-icon.svg` | Para sacar otro tamaño |

## El icono de pestaña

- **Es el isotipo pequeño,** el que está dibujado para 16 px, sin ningún cambio.
- **Cambia con el tema del navegador:** `symbol-small.light` con el claro y `symbol-small.dark` con el oscuro. Los dos van en el mismo SVG.
- **La imagen fija es la de noche.** Vale sobre una pestaña clara y sobre una oscura, porque su aguja cae siempre sobre el blanco. La de día perdería la aguja en una pestaña oscura. A cambio, sobre una pestaña blanca el aro queda pálido, con un contraste de 2,2:1: ahí el icono se reconoce por la aguja.
- **El fondo es transparente.**

## El icono de la aplicación

- **Es el isotipo de noche sobre el negro de la app,** `primitive.color.road`. Es el mismo de día y de noche.
- **El mando mide la mitad del lado y va en el centro.** Es la zona de respeto de la marca: medio mando por cada lado.
- **El mismo dibujo vale entero y recortado.** Android puede recortar el icono hasta un círculo del 80 % del lado, y el mando cabe dentro.
- **El fondo llega hasta los bordes, sin esquinas redondas y sin transparencia.** El recorte lo hace cada móvil.

## Los colores alrededor

| Dónde | Valor |
|---|---|
| La barra del sistema, de día | `color.surface` de día, `#f4f6f7` |
| La barra del sistema, de noche | `color.surface` de noche, `#16181d` |
| El fondo mientras se abre la aplicación | `primitive.color.road`, `#16181d`, siempre |

- **La barra lleva el fondo de la pantalla,** para que la cabecera siga hasta arriba.
- **El fondo al abrirse es uno solo** porque el manifiesto no admite uno por tema. Es el del icono, y así no se le ve el borde.

## Lo que no hace

- No hay icono para Safari anclado ni para Windows, ni imágenes de arranque para el iPhone. Está dicho en el #495.

## Registro de nodos

En el archivo de Penpot que dice `contract-photo/README.md`. Los colores de estos nodos van fijos: no cambian con el tema.

En la página «Sesión 19 · #498 · el icono de pestaña», `f93b006c-42fe-80b9-8009-2cc607f3f173`:

| Nodo | Identificador |
|---|---|
| `icono / claro` | `f93b006c-42fe-80b9-8009-2cc62104b086` |
| `icono / oscuro` | `f93b006c-42fe-80b9-8009-2cc626b261cc` |
| `imagen fija / sobre claro` | `f93b006c-42fe-80b9-8009-2cc62ccd68a9` |
| `imagen fija / sobre oscuro` | `f93b006c-42fe-80b9-8009-2cc632c11b66` |

En la página «Sesión 20 · #379 · el icono de la aplicación», `f93b006c-42fe-80b9-8009-2cc635ac4a47`:

| Nodo | Identificador |
|---|---|
| `app-icon / 512` | `f93b006c-42fe-80b9-8009-2cc63ed336b2` |
| `app-icon / 192` | `f93b006c-42fe-80b9-8009-2cc644d7ff2e` |
| `app-icon / 180` | `f93b006c-42fe-80b9-8009-2cc6453e6889` |
| `muestra / recorte` | `f93b006c-42fe-80b9-8009-2cc64b16fc79` |
| `barra / día` | `f93b006c-42fe-80b9-8009-2cc65f70b97d` |
| `barra / noche` | `f93b006c-42fe-80b9-8009-2cc6657871f7` |
