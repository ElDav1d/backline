# La tarjeta del «se busca»

Identificador: `wanted-card`. Es una imagen, no una pantalla ni un componente UI.

## Para qué sirve

Es lo que se ve al compartir el enlace de la página pública, `contract-photo/wanted-public/wanted-public.md`, en un chat o en una red. Es la única pieza expresiva del producto: un cartel a una tinta sobre papel de color.

## Anatomía

Mide 1200 × 630 px. Las medidas son del nodo, en píxeles de la imagen.

| Parte | Qué es | Letra | Desde la izquierda y desde arriba |
|---|---|---|---|
| El papel | Todo el fondo | | 0 y 0 |
| El marco | Un rectángulo sin relleno de 1152 × 582, con una línea de 6 por dentro | | 24 y 24 |
| El rótulo | «SE BUSCA» | Voz de trabajo, 700, a 48, con 3 entre letras | 72 y 62 |
| La pieza | Su nombre. Es lo más grande | Voz de trabajo, 700, a 120 | 72 y 122 |
| La ciudad | Su nombre | Voz de las ciudades, 700, a 96 | 72 y 268 |
| El día | «Sábado 19 de diciembre» | Voz de trabajo, 700, a 56 | 72 y 378 |
| El símbolo de la marca | El hueco, un cuadrado de 64 con las esquinas a 8 | | 72 y 496 |
| El nombre de la marca | «bookliner» | Voz de las ciudades, 500, a 76 | 152 y 488 |

- **El interlineado de todos los textos es 1,05.**
- **Los tamaños no son tokens:** esto es una imagen, no una página, y no crece con la letra del usuario.

## Los colores

| Parte | Valor |
|---|---|
| El papel | `primitive.color.amber` |
| Todo lo demás, también la marca | `primitive.color.road` |

- **No tiene temas.** Una imagen compartida no puede seguir el tema de quien la recibe. Por eso usa la capa primitiva, y es la única que lo hace.
- **El contraste es de 8,93:1.**
- **La marca va en tinta,** no en su color, que sobre el ámbar no se lee. El símbolo es un hueco y el nombre es provisional: ver `contract-photo/page-header/page-header.md`.

## Reglas

- **El papel es ámbar.** Decidido en la pregunta 150 del plan. La pieza va más grande que la ciudad, por la pregunta 149.
- **La marca se tiene que leer en el chat:** a unos 290 px de ancho, que es una aproximación, su letra queda a unos 18 px.
- **Un texto que no cabe a lo ancho baja de tamaño hasta caber en una línea.** El ancho disponible es de 1056 px. Esta regla no está dibujada.
- **Lleva su texto alternativo:** «Se busca», la pieza, la ciudad y el día.
- **Pesa menos de 300 KB.** La única cifra oficial que se encontró es de 600 KB, y quien la usa habla de 300.
- **Cómo la enseña y la recorta cada aplicación no está documentado.** Se prueba al construirla, enviándose el enlace. Está en el #67.

## Lo que no hace

- No enseña nombres de personas, teléfonos, la sala, el precio ni la fecha límite.
- No dice qué se ve al compartir el enlace de un «se busca» cerrado: no está dibujado, y se pregunta en el ticket.

## Registro de nodos

Tablero de la página de la sesión de diseño 5, `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`.

| Nodo | Identificador | Captura |
|---|---|---|
| `wanted-card / default` | `03a46d67-49b0-8045-8009-19e33f11e005` | ![](captures/default.png) |
