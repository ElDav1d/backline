# Identificarse: entrar con el enlace

Identificador: `identify-link`. Es una pantalla, no un componente UI.

## Para qué sirve

Es la página que abre el enlace del correo. Pide un toque para entrar: abrirla no gasta el enlace, porque hay programas de correo que abren los enlaces antes que la persona. No tiene vuelta atrás: se llega desde fuera.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `no-back` |
| El texto | En `ready` y `waiting`: un párrafo `body` y el correo en `strong` |
| El aviso | `Notice`, tipo `tension`. Solo en `expired` |
| El enlace | `Link`. Solo en `expired`. Lleva a pedir el correo |
| La acción | `Button`, `primary`, «Entrar». No está en `expired` |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `ready` | Listo para entrar | Se abre un enlace que vale | Con qué correo se va a entrar, y un solo botón |
| `waiting` | Esperando | Tras pulsar «Entrar» | El botón en `waiting`, con «Entrando…» |
| `expired` | El enlace ya no vale | El enlace caducó o ya se usó | El título lo dice. El aviso de tensión dice por qué. No hay botón: solo el enlace para pedir otro |

- **Al entrar, vuelve a lo que estaba haciendo,** con lo escrito.
- **Abrir la página no gasta el enlace.** Lo gasta pulsar «Entrar».
- **Si la espera tarda,** sale el mismo aviso que en `contract-photo/identify-email/identify-email.md`.
- **En `expired` no hay barra de abajo en ningún ancho.**

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: la acción va bajo el contenido, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Lleva la cabecera con la marca en los tres anchos:** es una pantalla sin tarea en curso. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **En `expired`, el foco va al título,** que dice lo que pasa.

## Textos

| Qué | Texto |
|---|---|
| Título | «Entrar»; si el enlace ya no vale, «El enlace ya no vale» |
| Texto | «Vas a entrar con este correo:» y el correo |
| Acción | «Entrar»; mientras espera, «Entrando…» |
| Aviso | «Han pasado más de 10 minutos o ya se usó. Pide otro.» |
| Enlace | «Pedir otro enlace» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- El título de la pantalla del enlace que ya no vale dice lo que pasa. Decidido el 15 de diciembre.

## Lo que no hace

- No tiene vuelta atrás.
- No entra sola al abrirse.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 4 · #33 · la identidad y la hoja del concierto», `19d0d958-8dfb-80ae-8009-18a79594153e`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `identify-link / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `ready` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18ad8e1dc742` | ![](captures/ready.light.png) | ![](captures/ready.dark.png) |
| `waiting` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18b141bfd4ea` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `expired` | Móvil, 390 px | `19d0d958-8dfb-80ae-8009-18b2799e54b7` | ![](captures/expired.light.png) | ![](captures/expired.dark.png) |
| `ready` | Tablet, 768 px | `19d0d958-8dfb-80ae-8009-18bf19b15d7d` | ![](captures/ready-tablet.light.png) | ![](captures/ready-tablet.dark.png) |
| `ready` | Escritorio, 1280 px | `19d0d958-8dfb-80ae-8009-18bf41cf38b1` | ![](captures/ready-desktop.light.png) | ![](captures/ready-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
