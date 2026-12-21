# ¿Retirar la elección?

Identificador: `reply-withdraw`. Es una pantalla, no un componente UI.

## Para qué sirve

Retirar la elección avisa por correo a quien alquila, y ese correo no se deshace: se confirma en su propia pantalla. Sale al pulsar «Retirar la elección» en `contract-photo/reply-detail/reply-detail.md`, en su estado `chosen`. Decidido en las preguntas 183 y 184 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | Solo en escritorio: `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `back`, con la pregunta como título. La vuelta, con el nombre de la pieza y lo que es, lleva a la respuesta, sin retirar nada |
| La consecuencia | Un párrafo `body` |
| La acción | `Button`, `primary`, «Retirar la elección» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `confirm` | Confirmar | Se llega desde la respuesta elegida | La pregunta como título, la consecuencia y el botón principal |
| `waiting` | Esperando | Tras pulsar la acción | El botón en `waiting`, con «Retirando…» |
| `failed` | No se ha podido retirar | Falla al retirar | El aviso de error arriba, la consecuencia debajo y el botón principal para reintentar |

- **El botón es principal, no de peligro.** Quien organiza puede volver a elegir, y la respuesta sigue ahí: no se pierde nada. Lo único que no se deshace es el correo a quien alquila, y si eso contara el rojo se gastaría en cada acción que avisa a otra persona. Decidido por David en la pregunta 183 del plan.
- **El identificador de cada estado lleva el nombre del tablero sin `withdraw-`:** `withdraw-confirm` es `confirm` y `withdraw-waiting` es `waiting`.
- **En `failed` el aviso va lo primero,** encima de la consecuencia, y dice «No se ha podido retirar la elección. Vuelve a intentarlo.». La elección sigue como estaba y se puede reintentar con el mismo botón. Como el botón es principal y no de peligro, no se aplica la regla de la pregunta 127 sobre el rojo y el ámbar en una misma pantalla.
- **El identificador de `failed` es el del tablero sin `withdraw-`:** `withdraw-failed`.
- **Tras retirar, quien organiza vuelve a la respuesta,** a `contract-photo/reply-detail/reply-detail.md`, en su estado `withdrawn`. La respuesta vuelve a ofrecer «Elegir esta respuesta» y lleva arriba un aviso `info`: «Has retirado la elección. Le hemos avisado por correo.». Decidido en la pregunta 216 del plan.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción va en la barra de abajo, fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera con la marca y la columna de `size.column`, 576 px, centrada. No hay barra: la acción va bajo la consecuencia, a la izquierda, y mide lo que su texto más su relleno |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página.**
- **Al llegar a la pantalla, el foco va al título.**
- **El foco no empieza en el botón,** sino en el título: la acción no se hace con un Intro de más.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.**

## Textos

| Qué | Texto |
|---|---|
| Título | «¿Retirar la elección?» |
| Vuelta | El nombre de la pieza y lo que es, por ejemplo «Pantalla de bajo 4×10» |
| Consecuencia | «Le avisaremos por correo de que ya no hace falta su pantalla, y el enlace que le llegó dejará de valer. Después podrás elegir otra respuesta.» |
| Acción | «Retirar la elección»; mientras espera, «Retirando…» |
| Aviso si no se retira | «No se ha podido retirar la elección. Vuelve a intentarlo.» |

- **No lleva «No se puede deshacer.»** A diferencia de `contract-photo/wanted-close/wanted-close.md`, no lleva esa frase.
- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien organiza.
- Retirar hace que el enlace del trato que le llegó a quien alquila deje de valer, y le llega un correo. A quien abra ese enlace, `contract-photo/deal-accept/deal-accept.md` le dice, en su estado `withdrawn`, que el trato ya no está disponible. El correo es texto, sin captura: pregunta 199 del plan.

## Lo que no hace

- No lleva un segundo botón para volver: eso lo hace la barra de arriba.
- No usa el botón de peligro.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`, en la lámina «3 · Elegir una respuesta, en los tres anchos». Cada tablero se llama `reply-detail / withdraw-<estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `confirm` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c6f870c3a84` | ![](captures/confirm.light.png) | ![](captures/confirm.dark.png) |
| `waiting` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c68c93dca0e` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `15972f73-5460-8090-8009-1ed9747c2f79` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `confirm` | Tablet, 768 px | `bc8d00ff-0fd3-8012-8009-1c808466e730` | ![](captures/confirm-tablet.light.png) | ![](captures/confirm-tablet.dark.png) |
| `confirm` | Escritorio, 1280 px | `bc8d00ff-0fd3-8012-8009-1c7e58aa1f3b` | ![](captures/confirm-desktop.light.png) | ![](captures/confirm-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** `waiting` y `failed` se construyen igual en los tres.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
