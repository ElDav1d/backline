# ¿No puedes llevar tu pantalla de bajo?

Identificador: `deal-decline`. Es una pantalla, no un componente UI.

## Para qué sirve

Decir «No puedo llevarla» no se puede deshacer y avisa por correo a quien organiza para que elija otra respuesta: se confirma en su propia pantalla. Sale al pulsar «No puedo llevarla» en `contract-photo/deal-accept/deal-accept.md`. Decidido en las preguntas 181 y 184 del plan.

Quien alquila puede decirlo entre que lo eligen y que acepta: sin esa salida, quien organiza solo recibiría silencio. El aviso no es para quien alquila, es para que quien organiza no espere en silencio. Pregunta 181.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | Solo en escritorio: `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `back`, con la pregunta como título. La vuelta, «Te han elegido», lleva a aceptar el trato, sin decir nada |
| El aviso | `Notice` de tipo `error`, solo en `failed`. Va lo primero |
| La consecuencia | Un párrafo `body` |
| «No se puede deshacer.» | En `strong` |
| La acción | `Button`, `danger`, «No puedo llevarla» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **Es la pantalla de confirmar del trato,** como `contract-photo/wanted-close/wanted-close.md` lo es del «se busca». Sus reglas del botón de peligro están en `contract-photo/button/button.md`.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `confirm` | Confirmar | Se llega desde aceptar el trato | La pregunta como título, la consecuencia, «No se puede deshacer.» y el botón de peligro |
| `waiting` | Esperando | Tras pulsar la acción | El botón de peligro en `waiting`, con «Avisando…»: sigue en su color, con el marco de pulsado |
| `failed` | No se ha podido avisar | Falla el aviso a quien organiza | El aviso de error arriba, y debajo la misma consecuencia y el botón de peligro, que vuelve a intentarlo |

- **Los identificadores quitan el prefijo `decline-` del nombre del tablero:** `decline-confirm` es `confirm`, `decline-waiting` es `waiting` y `decline-failed` es `failed`.
- **El fallo se dice en esta misma pantalla,** con el botón de peligro y el aviso de error juntos. Es la excepción a la pregunta 127 del plan, que no deja el rojo en la misma pantalla que el ámbar, y solo vale para este fallo. Decidido por David en la pregunta 185. El fallo del cierre del «se busca» sigue diciéndose fuera de su pantalla de confirmar.
- **Al confirmar con éxito, se vuelve a `contract-photo/deal-accept/deal-accept.md`,** que queda en su estado `declined`.
- **Se llega a `confirm` desde los estados de aceptar que llevan «No puedo llevarla»:** `open`, `missing-phone` y `failed`.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera con la marca y la columna de `size.column`, 576 px, centrada. No hay barra: el botón de peligro va bajo «No se puede deshacer.», a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página.**
- **Al llegar a la pantalla, el foco va al título.**
- **El foco no empieza en el botón,** sino en el título: la acción no se hace con un Intro de más.
- **Si falla, el aviso de error recibe el foco.**
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.**

## Textos

| Qué | Texto |
|---|---|
| Título | «¿No puedes llevar tu pantalla de bajo?» |
| Vuelta | «Te han elegido» |
| Consecuencia | «Le avisaremos a Ana, que organiza, para que elija otra respuesta. Este trato dejará de valer para ti.» |
| Aviso final | «No se puede deshacer.» |
| Acción | «No puedo llevarla»; mientras espera, «Avisando…» |
| Aviso `failed` | «No se ha podido avisar a Ana. Vuelve a intentarlo.» |

- **El título nombra la pieza con «tu», sin artículo.** Ningún texto fijo pone artículo, «otra» ni un adjetivo concordado delante del nombre de la pieza: se usa «tu», «su» o «tu «se busca» de…». Los pronombres de «la pieza» y el plan B, «tocar con la pantalla que hay en la sala», se quedan como están. Decidido en la pregunta 219 del plan.
- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien alquila, con el enlace de su correo.
- Al confirmar, a quien organiza le llega un correo para elegir otra respuesta, y la respuesta lo dice en `contract-photo/reply-detail/reply-detail.md`, en su estado `declined`. El correo es texto, sin captura: pregunta 199 del plan.

## Lo que no hace

- No lleva un segundo botón para volver: eso lo hace la barra de arriba.
- No dice qué pasa con lo que quien alquila escribió en aceptar si vuelve atrás: no está dibujado.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`, en la lámina «4 · Aceptar el trato, en los tres anchos». Cada tablero se llama `deal-accept / decline-<estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `confirm` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c3d8f0360f4` | ![](captures/confirm.light.png) | ![](captures/confirm.dark.png) |
| `waiting` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c668bc6ac19` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c77c73d2df6` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `confirm` | Tablet, 768 px | `bc8d00ff-0fd3-8012-8009-1c87f8526a8d` | ![](captures/confirm-tablet.light.png) | ![](captures/confirm-tablet.dark.png) |
| `confirm` | Escritorio, 1280 px | `bc8d00ff-0fd3-8012-8009-1c893fea1df9` | ![](captures/confirm-desktop.light.png) | ![](captures/confirm-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** El botón de peligro es el `Button` con su caja y su rótulo en `color.danger-fill` y `color.on-danger`. Lo que mide cada parte sale de la ficha de su componente.
- **Los textos del título cambiaron en los cinco tableros,** `confirm`, `waiting`, `failed` y `confirm` en tablet y escritorio, pero no sus identificadores.
- **Los tres anchos están dibujados en un solo estado,** `confirm`. `waiting` y `failed` se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
