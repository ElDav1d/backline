# Fijar y cambiar los horarios

Identificador: `deal-times`. Es una pantalla, no un componente UI.

## Para qué sirve

Es el formulario con el que quien organiza fija la hora de entrega, la de recogida y hasta qué día se puede reconfirmar, y con el que después cambia una hora. Se llega desde «Fijar los horarios» o «Cambiar los horarios» de `contract-photo/deal/deal.md`. Decidido en las preguntas 189 y 186 del plan.

Pide tres campos, los tres obligatorios: «Entrega a las», «Recogida a las» y «Reconfirmar hasta el», que es un día entero. No pide prueba de sonido, concierto ni final: la página del trato solo enseña a quien alquila la hora de entrega y la de recogida, que es lo que reconfirma. Pregunta 189.

El plazo no trae valor por defecto. Debajo dice para qué sirve: el último día en que el plan B todavía puede entrar.

Al cambiar una hora después de reconfirmar, se usa el mismo formulario sin el campo del plazo. El cambio devuelve el trato a «Sin reconfirmar», pero no cancela por silencio (pregunta 186). El día del concierto es igual: no hay excepción (pregunta 197).

Al cambiar los horarios antes de que quien alquila reconfirme, se usa el formulario de fijarlos con los tres campos rellenos con lo que hay, plazo incluido. El plazo se puede mover y sigue contando: si quien alquila no reconfirma a tiempo, el trato se cancela. Pregunta 204.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`, con el título «Fijar los horarios» o «Cambiar los horarios». La vuelta lleva al trato, sin guardar nada. En `load-failed`, el título es «Los horarios» y no hay vuelta |
| El aviso | `Notice` de tipo `error`. Solo en `failed` y en `load-failed`. Va lo primero |
| La frase | Un párrafo `body` con el trato en sus términos |
| Las dos horas | Dos `DateTime` de tipo `time`, «Entrega a las» y «Recogida a las», juntos en una fila. Miden 142 px cada uno en los tres anchos, y se encogen si no caben |
| El plazo | Un `DateTime` de tipo `date`, «Reconfirmar hasta el», y debajo un párrafo `body` que dice para qué sirve. No está al cambiar una hora ya reconfirmada |
| La consecuencia | Un párrafo `body` bajo el formulario |
| La acción | `PageBar`, `bottom` / `one-action`, «Fijar los horarios» o «Cambiar los horarios» |

- **Los campos son `DateTime`,** con sus variantes nuevas: la hora vacía y el error de la fecha y de la hora. Sus reglas están en `contract-photo/date-time/date-time.md`.
- **El hueco entre bloques es `space.page.gap`,** y el de las dos horas entre sí, `space.text.gap`.
- **El contenido lleva `space.page.inline` a cada lado.**
- **El mensaje de error de un campo lleva debajo el mismo hueco que encima,** `space.field.message`. Decidido por David el 19 de diciembre, en la pregunta 198.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Se llega desde «Fijar los horarios» | Los tres campos vacíos, con su formato: «hh:mm» y «dd/mm/aaaa» |
| `filled` | Relleno | Listo para enviar | Los tres campos con valor |
| `errors` | Con errores | Se envía y falta algo | Falta una hora, o las dos, o el plazo no cae entre hoy y el día del concierto. El mensaje va bajo su campo, con `DateTime` en error |
| `waiting` | Enviando | Tras pulsar el botón | El botón espera y dice «Fijando…» |
| `failed` | No se ha podido | Falla al guardar | El aviso arriba. Lo escrito sigue en su sitio y se puede reintentar |
| `load-failed` | No se ha podido cargar | El trato no llega | El título «Los horarios», el aviso de error y «Volver a intentarlo». Sin el formulario |
| `change-to-reconfirm` | Cambiar, sin reconfirmar | Quien alquila todavía no ha reconfirmado | El formulario de `filled`, con los tres campos rellenos con lo que hay. «Cambiar los horarios» |
| `change-reconfirmed` | Cambiar, ya reconfirmado | Quien alquila ya reconfirmó | El mismo formulario con las horas puestas y sin plazo. «Cambiar los horarios» |
| `filled-tablet` | Relleno | | El de móvil, en tablet |
| `filled-desktop` | Relleno | | El de móvil, en escritorio |
| `change-to-reconfirm-tablet` | Cambiar, sin reconfirmar | | El de móvil, en tablet |
| `change-to-reconfirm-desktop` | Cambiar, sin reconfirmar | | El de móvil, en escritorio |
| `errors-tablet` | Con errores | | El de móvil, en tablet |
| `errors-desktop` | Con errores | | El de móvil, en escritorio |
| `load-failed-tablet` | No se ha podido cargar | | El de móvil, en tablet |
| `load-failed-desktop` | No se ha podido cargar | | El de móvil, en escritorio |

- **El error de un campo se dice debajo de su campo,** y el fallo al guardar, en el aviso de arriba, como en el resto de formularios (pregunta 190).
- **Al fijar los horarios, a quien alquila le llega un correo para que reconfirme.** El correo es texto, sin diseño (pregunta 199).
- **Al cambiar una hora ya reconfirmada,** quien alquila recibe un correo y tiene que reconfirmar la nueva. A quien organiza se le dice que, si no contesta, el trato no se cancela: lo verá «Sin reconfirmar» y tendrá que pegarle un toque.
- **Al cambiar los horarios antes de reconfirmar,** a quien alquila le llega otra vez el correo «Toca reconfirmar», con las horas y el plazo nuevos. Ver `contract-photo/deal-emails/deal-emails.md`.
- **Al enviar, vuelve a la página del trato.**

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción va en la barra de abajo, fija. Las dos horas van juntas, cada una con el ancho del componente (142 px), y se encogen si no caben |
| Tablet | 0, es el mismo diseño | La columna a todo el ancho. Las dos horas van juntas, cada una con el ancho del componente (142 px), y no se estiran. El plazo mide lo que el componente (200 px). La acción, en la barra fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera de producto y la columna de `size.column`, 576 px, centrada. No hay barra: «Fijar los horarios» va debajo del formulario, a la izquierda. Los campos conservan el ancho del componente: la fecha, 200 px, y las dos horas juntas, 142 px cada una |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **En tablet los dos campos de hora van juntos,** no uno en cada media columna. Corrección de David el 18 de diciembre, en la pregunta 189.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **Los tres anchos están dibujados en `filled`, en `change-to-reconfirm`, en `errors` y en `load-failed`.** En el dibujo, en tablet y en escritorio los campos conservan el ancho del componente (`contract-photo/date-time/date-time.md`): la fecha, 200 px, y las dos horas juntas, 142 px cada una. No se estiran a la columna ni a media columna: lo que dice el nodo es lo que se construye.
- **Las dos horas van juntas a 142 px en los tres anchos,** también en móvil, y se encogen si no caben. El nodo `empty` las dibuja en otra posición: manda esto.
- **En móvil y en tablet no lleva la cabecera con la marca.** En escritorio sí. Ver `contract-photo/page-header/page-header.md`.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página.**
- **Al llegar a la pantalla, el foco va al título.**
- **Los campos son los de `contract-photo/date-time/date-time.md`:** se rellenan con teclado, y el error se dice con `aria-invalid` y `aria-describedby`.
- **El formato de hora y de fecha que enseña el navegador se acepta:** «--:--» en el campo vacío y «00:30» para las 0:30.
- **El aviso de `failed` recibe el foco,** como el de los fallos de `contract-photo/wanted/wanted.md`.

## Textos

| Qué | Texto |
|---|---|
| Títulos | «Fijar los horarios» y «Cambiar los horarios»; si no carga, «Los horarios» |
| La frase | «Juan trae su pantalla de bajo a La sala el sábado 19 de diciembre.» |
| Rótulos | «Entrega a las», «Recogida a las» y «Reconfirmar hasta el» |
| Formatos | «hh:mm» y «dd/mm/aaaa» |
| Para qué sirve el plazo | «El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B: se toca con la pantalla que hay en la sala.» El final es una de las tres formas del plan B (pregunta 257): «La primera banda pone la pieza.», «la sala pone la pieza.» o «se toca con…» y con qué |
| Consecuencia | «Al fijarlos, a Juan le llega un correo para que reconfirme.» y, al cambiar antes de reconfirmar, «Al cambiarlos, a Juan le llega otra vez el correo para que reconfirme, con las horas y el plazo nuevos.» |
| Al cambiar, ya reconfirmado | «Juan ya reconfirmó estas horas. Si cambias alguna, le llega un correo y tiene que reconfirmar la nueva.» y «Si no contesta, el trato no se cancela: lo verás «Sin reconfirmar» y tendrás que pegarle un toque.» |
| Errores | «Pon la hora de entrega.», «Pon la hora de recogida.» y «Elige un día entre hoy y el sábado 19, el del concierto.» El de cada hora no nombra la pieza (pregunta 260) |
| Acción | «Fijar los horarios» o «Cambiar los horarios»; mientras espera, «Fijando…» |
| Aviso si no se guarda | «No se han podido fijar los horarios. Lo escrito sigue aquí: vuelve a intentarlo.» |
| Aviso si no carga | «No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.» |
| Acción si no carga | «Volver a intentarlo» |

- **Los nombres, las horas y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien organiza.
- Los tres campos son obligatorios al fijar. El plazo cae entre hoy y el día del concierto.

## Lo que no hace

- No pide prueba de sonido, concierto ni final.
- No da valor por defecto al plazo.
- No pide el plazo al cambiar una hora ya reconfirmada.
- No dibuja los errores, la espera ni el fallo de «Cambiar los horarios»: son los de «Fijar los horarios».
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, lámina «8 · Fijar los horarios y reconfirmar», del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `times / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `empty` | Móvil, 390 px | `times / empty` | `bc8d00ff-0fd3-8012-8009-1d60594a3926` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `times / filled` | `bc8d00ff-0fd3-8012-8009-1d618d12715d` | ![](captures/filled.light.png) | ![](captures/filled.dark.png) |
| `waiting` | Móvil, 390 px | `times / waiting` | `bc8d00ff-0fd3-8012-8009-1d634fde32c0` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `times / failed` | `bc8d00ff-0fd3-8012-8009-1d669546b6be` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `change-reconfirmed` | Móvil, 390 px | `times / change-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d66c82035b0` | ![](captures/change-reconfirmed.light.png) | ![](captures/change-reconfirmed.dark.png) |
| `filled-tablet` | Tablet, 768 px | `times / filled / tablet` | `bc8d00ff-0fd3-8012-8009-1d6e60fa404f` | ![](captures/filled-tablet.light.png) | ![](captures/filled-tablet.dark.png) |
| `filled-desktop` | Escritorio, 1280 px | `times / filled / desktop` | `bc8d00ff-0fd3-8012-8009-1d6ea9adb48d` | ![](captures/filled-desktop.light.png) | ![](captures/filled-desktop.dark.png) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **El texto al 200 % no está dibujado:** se comprueba al construir.

Los tres de `change-to-reconfirm` son de otra página, «Sesión 8 · #271 · cambiar los horarios antes de reconfirmar», `15972f73-5460-8090-8009-201145709d76`, lámina «1 · Cambiar los horarios antes de reconfirmar». Son copias de los tableros de `filled`, con los textos cambiados.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `change-to-reconfirm` | Móvil, 390 px | `times / change-to-reconfirm` | `2bc230ce-e62d-805f-8009-20153a25bd4b` | ![](captures/change-to-reconfirm.light.png) | ![](captures/change-to-reconfirm.dark.png) |
| `change-to-reconfirm-tablet` | Tablet, 768 px | `times / change-to-reconfirm / tablet` | `2bc230ce-e62d-805f-8009-20153a25bd6d` | ![](captures/change-to-reconfirm-tablet.light.png) | ![](captures/change-to-reconfirm-tablet.dark.png) |
| `change-to-reconfirm-desktop` | Escritorio, 1280 px | `times / change-to-reconfirm / desktop` | `2bc230ce-e62d-805f-8009-20153a25bd8f` | ![](captures/change-to-reconfirm-desktop.light.png) | ![](captures/change-to-reconfirm-desktop.dark.png) |

Los de `errors` y `load-failed` son de otra página, «Sesión 14 · #384 · los textos del trato», `eceb016d-9f7f-8037-8009-2437dfa9bce4`. Los de `errors` sustituyen al nodo que tenía el estado.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `errors` | Móvil, 390 px | `times / errors / v2` | `8603e8a8-9aba-808f-8009-252272e1dc0d` | ![](captures/errors.light.png) | ![](captures/errors.dark.png) |
| `errors-tablet` | Tablet, 768 px | `times / errors / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a44441e89` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `errors-desktop` | Escritorio, 1280 px | `times / errors / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a446496dc` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `load-failed` | Móvil, 390 px | `times / load-failed` | `8603e8a8-9aba-808f-8009-2524f45ced5c` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `load-failed-tablet` | Tablet, 768 px | `times / load-failed / tablet` | `8603e8a8-9aba-808f-8009-2524f45ced69` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `load-failed-desktop` | Escritorio, 1280 px | `times / load-failed / desktop` | `8603e8a8-9aba-808f-8009-2524f45ced76` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Las capturas de móvil de `errors` son anteriores a este cambio.** Mandan el nodo y los textos de esta ficha.
