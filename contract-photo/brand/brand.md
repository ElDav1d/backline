# La marca

Identificador: `brand`. Son dibujos, no un componente UI: el logotipo y el isotipo, en SVG.

## Para qué sirve

Es lo que se reconoce del producto: en la cabecera, en la pestaña del navegador y en la pantalla de inicio del móvil. Esta ficha dice cómo es el dibujo. Dónde y cómo se usa lo dice el ticket de cada sitio, que cuelga del #495.

## Las piezas

| Pieza | Fichero | Cuándo |
|---|---|---|
| El logotipo | `logo.<versión>.svg` | Donde quepa a 20 px de alto o más |
| El isotipo | `symbol.<versión>.svg` | Solo, desde 24 px |
| El isotipo pequeño | `symbol-small.<versión>.svg` | Solo, a menos de 24 px. Está dibujado sobre una cuadrícula de 16 px |

## Anatomía

- **El logotipo es `noroadie`,** en minúsculas, con un mando de ampli en lugar de la primera «o». El mando es tan alto como la «d».
- **La letra es Jost, en su peso 750,** pasada a trazos. La web no la carga. El espacio entre letras está ajustado a mano por parejas, no es el de la fuente.
- **El isotipo es el mando solo.**
- **La aguja va del centro hacia abajo a la derecha,** a 135° desde arriba, con las puntas rectas. No toca el aro.

| Medida | En el logotipo y en el isotipo | En el isotipo pequeño |
|---|---|---|
| El grosor del aro | El 82 % del palo de la «d», que es una sexta parte del diámetro | 2 px de 16 |
| El grosor de la aguja | El 72 % del aro | 2,4 px de 16 |

- **El aro es más fino que las letras a propósito:** es una compensación óptica. Con el grosor de las letras, el hueco se cierra y ahoga la aguja.
- **El isotipo pequeño no es el grande reducido:** lleva el aro más fino y la aguja más gruesa, para que a 16 px se lea una raya y no una mancha.

## Los colores

| Versión | Las letras y el aro | El hueco del aro | La aguja |
|---|---|---|---|
| `light`, de día | `color.calm` de día, `#0f4c9c` | Sin relleno | `#16181d` |
| `dark`, de noche | `color.calm` de noche, `#7fb2f0` | `#f4f6f7` | `#16181d` |
| `positive`, a una tinta | `#16181d` | Sin relleno | `#16181d` |
| `negative`, a una tinta | `#f4f6f7` | Sin relleno | `#f4f6f7` |

- **La aguja es oscura en los dos temas.** En la web es `color.brand-pointer`.
- **De noche, el relleno es el blanco de la app.** En la web es `color.brand-face`.
- **`light` y `positive` van sobre fondo claro; `dark` y `negative`, sobre fondo oscuro.** La única excepción es la imagen fija del icono de pestaña, en `contract-photo/app-icons/app-icons.md`.
- **El ámbar no entra en la marca:** en la app significa que hay algo en juego.

## Reglas

- **El logotipo no baja de 20 px de alto.** Si no cabe, va el isotipo.
- **El isotipo no baja de 16 px.**
- **La zona de respeto es medio mando por cada lado,** en el logotipo y en el isotipo. Nada entra en ella.
- **El dibujo no se deforma, no se gira ni cambia de color** fuera de las cuatro versiones.
- **La licencia de la letra:** Jost es libre, con la licencia OFL 1.1, que permite usarla en un logotipo sin otro permiso y sin citarla: <https://openfontlicense.org/ofl-faq/>. Sustituye a Futura, cuyo dueño pide una licencia aparte para un logotipo.

## Lo que no hace

- **No hay monogramas** ni otra pieza que las tres de arriba.
- **No fija el nombre accesible ni el enlace de la marca en la cabecera:** son de `contract-photo/page-header/page-header.md`.
- **No lleva el icono de la aplicación ni el de pestaña ya montados:** están en `contract-photo/app-icons/app-icons.md`, y salen del isotipo.

## Registro de nodos

En el fichero de diseño «Sistema de diseño», en la página «Sesión 16 · #496 · el logotipo y el isotipo». Los colores de estos nodos van fijos: no cambian con el tema.

| Nodo | Identificador |
|---|---|
| `logo.light` | `f93b006c-42fe-80b9-8009-2bdc927bff3e` |
| `logo.dark` | `f93b006c-42fe-80b9-8009-2bdc9afa748f` |
| `logo.positive` | `f93b006c-42fe-80b9-8009-2bdca254177f` |
| `logo.negative` | `f93b006c-42fe-80b9-8009-2bdca882c012` |
| `symbol.light` | `f93b006c-42fe-80b9-8009-2bdcb6aa43e1` |
| `symbol.dark` | `f93b006c-42fe-80b9-8009-2bdcbec6893e` |
| `symbol.positive` | `f93b006c-42fe-80b9-8009-2bdcc5c38035` |
| `symbol.negative` | `f93b006c-42fe-80b9-8009-2bdccc5f64fb` |
| `symbol-small.light` | `f93b006c-42fe-80b9-8009-2bdcb7f6ac33` |
| `symbol-small.dark` | `f93b006c-42fe-80b9-8009-2bdcbfba1c75` |
| `symbol-small.positive` | `f93b006c-42fe-80b9-8009-2bdcc6b521d0` |
| `symbol-small.negative` | `f93b006c-42fe-80b9-8009-2bdccd502a56` |
