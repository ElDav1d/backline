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
| La marca | El logotipo, `contract-photo/brand/logo.positive.svg`, a 80 de alto y 415 de ancho | | 72 y 480 |

- **El interlineado de todos los textos es 1,05.**
- **Los tamaños no son tokens:** esto es una imagen, no una página, y no crece con la letra del usuario.

## Los colores

| Parte | Valor |
|---|---|
| El papel | `primitive.color.amber` |
| Todo lo demás, también la marca | `primitive.color.road` |

- **No tiene temas.** Una imagen compartida no puede seguir el tema de quien la recibe. Por eso usa la capa primitiva, y es la única que lo hace.
- **El contraste es de 8,93:1.**
- **La marca va a una tinta,** la misma que el resto, y no en su color, que sobre el ámbar no se lee. Es la versión `positive` de `contract-photo/brand/brand.md`.

## Reglas

- **El papel es ámbar.** Decidido en la pregunta 150 del plan. La pieza va más grande que la ciudad, por la pregunta 149.
- **La marca se tiene que leer en el chat:** a unos 290 px de ancho, que es una aproximación, el logotipo queda a unos 19 px de alto.
- **Los 80 px de alto del logotipo son lo que cabe** con la zona de respeto de su ficha: medio mando, 40 px, hasta el día por arriba y hasta el marco por abajo.
- **El mínimo de 20 px de la ficha de la marca se mide aquí en la imagen,** no en el chat, donde cada aplicación la encoge a su manera. No se cambia por el isotipo: quien recibe el enlace no conoce el producto y tiene que leer su nombre.
- **Un texto que no cabe a lo ancho baja de tamaño hasta caber en una línea.** El ancho disponible es de 1056 px. Esta regla no está dibujada.
- **Lleva su texto alternativo:** «Se busca», la pieza, la ciudad y el día.
- **Pesa menos de 300 KB.** La única cifra oficial que se encontró es de 600 KB, y quien la usa habla de 300.
- **Cómo la enseña y la recorta cada aplicación no está documentado.** Se prueba al construirla, enviándose el enlace. Está en el #67.

## Lo que no hace

- No enseña nombres de personas, teléfonos, la sala, el precio ni la fecha límite.
- No dice qué se ve al compartir el enlace de un «se busca» cerrado: no está dibujado, y se pregunta en el ticket.

## Registro de nodos

Tablero de la página de la sesión de diseño 18, `f93b006c-42fe-80b9-8009-2c0323edcd46`, del archivo de Penpot que dice `contract-photo/README.md`.

| Nodo | Identificador | Captura |
|---|---|---|
| `wanted-card / default` | `f93b006c-42fe-80b9-8009-2c0337a99ee1` | ![](captures/default.png) |
