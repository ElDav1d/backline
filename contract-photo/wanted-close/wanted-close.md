# Confirmar el cierre de un «se busca»

Identificador: `wanted-close`. Es una pantalla, no un componente UI.

## Para qué sirve

Cerrar un «se busca» no se puede deshacer y avisa por correo a quien respondió: se confirma en su propia pantalla. Sale en dos casos: al pulsar «Cerrar el «se busca» sin elegir» y al decir quién pone una pieza que tiene un «se busca» abierto.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`, con la pregunta como título. La vuelta, con el nombre de la pieza, lleva a donde se estaba, sin cerrar nada |
| La consecuencia | Un párrafo `body` |
| «No se puede deshacer.» | En `strong` |
| La acción | `Button`, `danger`, «Cerrar el «se busca»» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `default` | Sin elegir a nadie | Se llega desde el «se busca» | La consecuencia dice que la pieza se queda sin cubrir |
| `covered` | La pieza ya la pone alguien | Se guarda en la pieza quién la pone | La consecuencia dice quién la pone |
| `waiting` | Esperando | Tras pulsar la acción | El botón en `waiting`, con «Cerrando…» |

- **Es la única pantalla de esta foto con el botón de peligro.** Sus reglas están en `contract-photo/button/button.md`.
- **Aquí no hay nada en el color de tensión.** Por eso un cierre que falla no se dice aquí: se vuelve a `contract-photo/wanted/wanted.md`, en su estado `close-failed`.
- **Al cerrar desde `covered`, se guarda también quién pone la pieza.** Las dos cosas, o ninguna. Decidido en la pregunta 157 del plan.
- **Al cerrar, vuelve a la hoja.**

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. No hay barra: la acción va bajo el contenido, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El foco no empieza en el botón,** sino en el título: la acción no se hace con un Intro de más.

## Textos

| Qué | Texto |
|---|---|
| Título | «¿Cerrar el «se busca» sin elegir a nadie?», o «¿Dar la pieza por cubierta y cerrar el «se busca»?» |
| Consecuencia, sin elegir | «La pieza se queda sin cubrir. Las 2 personas que respondieron recibirán un correo que dice que ya no se busca.» |
| Consecuencia, cubierta | «La pone» y la banda o la sala, y la misma frase del correo |
| Con una respuesta | «La persona que respondió recibirá un correo que dice que ya no se busca.» |
| Sin respuestas | La frase del correo no sale |
| Aviso final | «No se puede deshacer.» |
| Acción | «Cerrar el «se busca»»; mientras espera, «Cerrando…» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien organiza.

## Lo que no hace

- No lleva un segundo botón para volver: eso lo hace la barra de arriba.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `wanted-close / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `default` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f491efe84f` | ![](captures/default.light.png) | ![](captures/default.dark.png) |
| `covered` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f8f8487ca4` | ![](captures/covered.light.png) | ![](captures/covered.dark.png) |
| `waiting` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f91bfa4d28` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `default` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19f4d7cadec2` | ![](captures/default-tablet.light.png) | ![](captures/default-tablet.dark.png) |
| `default` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19f4b524bb16` | ![](captures/default-desktop.light.png) | ![](captures/default-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
