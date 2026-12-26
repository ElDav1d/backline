# Aceptar el trato

Identificador: `deal-accept`. Es una pantalla, no un componente UI.

## Para qué sirve

Es lo que ve quien alquila al abrir el enlace del correo «Te han elegido». Le dice el trato en sus términos, con las condiciones a la vista, y le deja aceptarlo o decir que no puede llevarla. Abrir el enlace ya comprueba su correo: identificarse y aceptar son el mismo paso. Viene de `contract-photo/reply-detail/reply-detail.md`, donde quien organiza eligió su respuesta.

Tiene tres niveles de lectura, por este orden: primero el trato en una frase; después las condiciones, a la vista y en texto normal, porque lo que compromete no se esconde antes de aceptar; y, al final, sus datos para el día, que solo verá quien organiza.

- **Quien alquila escribe su nombre y su teléfono al aceptar.** Quien organiza no escribe nada: el trato usa el «A quién llamar» de la hoja. El teléfono es obligatorio, porque el día del concierto quien organiza lo necesita, y el nombre también, para saber a quién llamar. Decidido en las preguntas 180 y 218 del plan.
- **«No puedo llevarla» avisa a quien organiza** para que elija otra respuesta. Es la salida de quien alquila entre que lo eligen y acepta. Decidido en la pregunta 181 del plan.
- **Un «no» va en texto suelto, sin aviso ni visto.** Vale para `withdrawn`, `expired` y `declined`. Decidido en la pregunta 182 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | Solo en escritorio: `contract-photo/page-header/page-header.md` |
| La barra de arriba | `PageBar`, `top` / `no-back`, con «Te han elegido» como título. Se llega desde un correo: no hay un sitio al que volver |
| El aviso | `Notice` de tipo `error`, solo en `failed`. Va lo primero |
| El trato | Una frase en `strong` |
| Las condiciones | Tres bloques, cada uno con un título de sección y su texto `body`: «La pieza», «Entrega y recogida» y «El dinero» |
| Para el día | Un título de sección y dos `TextField`, «Tu nombre» y «Tu teléfono», y una línea `body` que dice quién lo verá |
| Lo que firma | Una frase `strong`: el trato queda registrado a su nombre, con su correo y la fecha de hoy |
| La línea y su enlace | «La línea junto al botón y el enlace», en `contract-photo/data-policy/data-policy.md`. Justo antes de las acciones, así que va antes de «No puedo llevarla». Solo en los estados con formulario: `open`, `missing-phone`, `missing-name` y `failed` |
| «No puedo llevarla» | `Button`, `secondary`, en la columna |
| «Aceptar el trato» | `Button`, `primary`. En la barra de abajo en móvil y en tablet, y en la columna en escritorio |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**
- **Los estados sin acción** (`withdrawn`, `expired` y `declined`) tienen solo texto suelto bajo el título y un bloque con el día, la sala y la pieza: el día y el sitio en `strong`, la pieza en `body`.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `open` | Abierto | Se abre el enlace del correo y el trato sigue vigente | El trato, las condiciones, los dos campos vacíos, «No puedo llevarla» y, aparte, «Aceptar el trato» |
| `missing-phone` | Falta el teléfono | Se pulsa «Aceptar el trato» sin teléfono | Ese campo, en `error`, con «Escribe tu teléfono: quien organiza lo necesita para el día.» El nombre, rellenado, se conserva |
| `missing-name` | Falta el nombre | Se pulsa «Aceptar el trato» sin nombre | Ese campo, en `error`, con «Escribe tu nombre: así sabrá quien organiza a quién llamar.» El teléfono, rellenado, se conserva |
| `withdrawn` | Ya no está disponible | Quien organiza retiró la elección o eligió otra, y a quien alquila le llegó un correo | Texto suelto, sin visto: es un no. El día, la sala y la pieza. Sin acción |
| `expired` | Plazo vencido | Pasó la fecha límite del «se busca» sin aceptarlo | Texto suelto, sin visto. El día, la sala y la pieza. Sin acción |
| `failed` | No se ha podido aceptar | Falla el aceptar | El aviso de error, arriba. Lo escrito se conserva y «Aceptar el trato» sigue ahí para reintentar |
| `declined` | Ha dicho que no puede | Quien alquila ha confirmado «No puedo llevarla» | Texto suelto, sin visto: es un no. A quien organiza le llega un correo. Sin acción |

- **Se comprueba al pulsar la acción, no antes.** Como en el resto de formularios de la foto: pregunta 137 del plan.
- **El mensaje de error del campo lleva debajo el mismo hueco que encima,** `space.field.message`, como dice la pregunta 198. La captura de `missing-phone` lo muestra, y también `missing-name`.
- **Con errores, el foco va al campo con error,** y lo escrito sigue en su sitio.
- **El nombre es obligatorio, y su error se ve igual que el del teléfono.** Decidido en la pregunta 218 del plan.
- **Si faltan los dos datos, cada campo lleva su error y el foco va al primero,** el del nombre. Decidido en la pregunta 218 del plan.
- **«Aceptar el trato» cierra el trato.** Qué pantalla ve quien alquila al aceptar no está dibujado en esta lámina; la página del trato está en `contract-photo/deal/deal.md`.
- **«No puedo llevarla» lleva a su pantalla de confirmar,** `contract-photo/deal-decline/deal-decline.md`. No avisa a nadie por sí mismo. `declined` es cómo queda esta pantalla cuando se vuelve de confirmar con éxito. Decidido en la pregunta 184 del plan: es un botón secundario, no un enlace.
- **El fallo de «No puedo llevarla» no se dice aquí,** sino en su pantalla de confirmar. Excepción de la pregunta 185.
- **En `withdrawn`, `expired` y `declined` no hay botones.** Quien alquila no tiene nada que hacer.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. «Aceptar el trato» va en la barra de abajo, fija. «No puedo llevarla» sigue en la columna, bajo la frase de lo que firma |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La barra, fija, con «Aceptar el trato». En `missing-name`, «No puedo llevarla» sigue en la columna |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera con la marca y la columna de `size.column`, 576 px, centrada. No hay barra: las dos acciones van juntas bajo la frase de lo que firma, a la izquierda, la principal primero, también en `missing-name`. Las condiciones siguen a la vista |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.
- **Las condiciones no se pliegan en ningún ancho.** Está dibujado así en escritorio, a la vista; es la pregunta 168 del plan, según la lámina.
- **Dibujados en tablet y escritorio, `open` y el estado de #274, `missing-name`.** Los demás estados se colocan igual.
- **Un estado nuevo se dibuja en los tres anchos aunque se espere que se vea igual:** no se da por hecho. Decidido por David el 21 de diciembre de 2026.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **Con errores, el foco va al primer campo con error.** El aviso de `failed` recibe el foco.
- **Cada campo tiene su etiqueta,** y su error se anuncia con él.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.**

## Textos

| Qué | Texto |
|---|---|
| Título | «Te han elegido» |
| El trato | «Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.» |
| La pieza | «La pieza» y la descripción que escribió quien respondió |
| Entrega y recogida | «Entrega y recogida»; la sala con su dirección, cuándo se entrega y cuándo se recoge, y «Las horas se fijan unos días antes.» |
| El dinero | «El dinero»; lo que se cobra y cuándo, quién paga y cuánto cada banda, y «Si algo se rompe, lo paga quien lo rompe.» |
| Para el día | «Para el día», «Tu nombre» («Cómo quieres que te llamen») y «Tu teléfono» («600 000 000»), y «Solo lo verá Ana, que organiza, para el día del concierto.» |
| Lo que firma | «Al aceptar, el trato queda registrado a tu nombre, con tu correo juan@correo.es y la fecha de hoy.» |
| Línea junto a las acciones | «David Vivó, responsable de bookliner, guarda tu nombre, tu correo y tu teléfono para este trato. Puedes pedir verlos, corregirlos o borrarlos.» |
| Enlace a la política | «Qué hacemos con tus datos» |
| Acciones | «Aceptar el trato» y «No puedo llevarla» |
| Error del nombre | «Escribe tu nombre: así sabrá quien organiza a quién llamar.» |
| Error del teléfono | «Escribe tu teléfono: quien organiza lo necesita para el día.» |
| Ya no está disponible | «Este trato ya no está disponible: quien organiza ha elegido otra respuesta o ha retirado su elección. Gracias por echar un cable.» |
| Plazo vencido | «Se acabó el plazo para aceptar este trato. Ya no hace falta que hagas nada.» |
| Ha dicho que no puede | «Le hemos dicho a Ana que no puedes llevarla. Ya no hace falta que hagas nada. Gracias por avisar.» |
| Día, sala y pieza, en los estados sin acción | «Sábado 19 de diciembre, en La sala, Vitoria-Gasteiz.» y «Pantalla de bajo 4×10, a 8 Ω. Con ruedas.» |
| Aviso `failed` | «No se ha podido aceptar el trato. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- Solo lo hace quien alquila, con el enlace del correo «Te han elegido». El enlace deja de valer si quien organiza retira la elección o elige otra.
- El teléfono (pregunta 180) y el nombre (pregunta 218) son obligatorios.
- El nombre y el teléfono los ve solo quien organiza, y solo para el día del concierto.
- Los correos que salen de aquí («Te han elegido» y el aviso de «No puedo llevarla») son texto, sin captura: pregunta 199 del plan.

## Lo que no hace

- No dibuja el caso de que falten el nombre y el teléfono a la vez: cada campo lleva su error y el foco va al primero, pero no está dibujado.
- No deja aceptar con el plazo vencido, ni cuando la elección ya no vale.
- No lleva aviso con visto en los estados que dicen «no». Pregunta 182.
- No dice qué ve quien alquila al aceptar: no está dibujado aquí.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`, en la lámina «4 · Aceptar el trato, en los tres anchos». Cada tablero se llama `deal-accept / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los tres de `open` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `open` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26deb038afc1` | Sin captura | Sin captura |
| `missing-phone` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1dca8959cf` | ![](captures/missing-phone.light.png) | ![](captures/missing-phone.dark.png) |
| `missing-name` | Móvil, 390 px | `a8eafb66-84d8-80e0-8009-218b29826122` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `withdrawn` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1de5cb2547` | ![](captures/withdrawn.light.png) | ![](captures/withdrawn.dark.png) |
| `expired` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1df8b00d6a` | ![](captures/expired.light.png) | ![](captures/expired.dark.png) |
| `failed` | Móvil, 390 px | `bc5b3f23-b53a-8049-8009-1c1e0dabba8d` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `declined` | Móvil, 390 px | `bc8d00ff-0fd3-8012-8009-1c3ea5eff57c` | ![](captures/declined.light.png) | ![](captures/declined.dark.png) |
| `open` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26deb038af9e` | Sin captura | Sin captura |
| `missing-name` | Tablet, 768 px | `a8eafb66-84d8-80e0-8009-219c50fb8265` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `open` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26deb038af79` | Sin captura | Sin captura |
| `missing-name` | Escritorio, 1280 px | `a8eafb66-84d8-80e0-8009-219c945530b9` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en dos estados,** `open` y `missing-name`.
- **El dibujo de `missing-phone`, `missing-name` y `failed` es anterior a la línea,** que se coloca igual. Sus capturas tampoco la llevan. En `withdrawn`, `expired` y `declined` no va.
- **Los ficheros `open` de `captures/` son de los nodos anteriores,** sin la línea: `bc5b3f23-b53a-8049-8009-1c1d50511886`, `bc8d00ff-0fd3-8012-8009-1c87af09b5dc` y `bc8d00ff-0fd3-8012-8009-1c88441be329`.
- **`missing-name` está en la página «Sesión · #274»,** `1842b3ae-03d7-807a-8009-216bf2a44e54`, en la lámina «2 · Aceptar el trato: falta el nombre», rotulada «PROPUESTA» hasta que la PR se fusione. Está en móvil, tablet y escritorio, en la misma lámina, y se dibujó sin dar por hecho que se ve igual (decidido por David el 21 de diciembre de 2026). Es una copia de `missing-phone`: «Tu nombre» en `TextField` `error`, con el placeholder «Cómo quieres que te llamen» y el mensaje, y «Tu teléfono» en `TextField` `filled`, con «622 222 222» de muestra.
- **Los tableros de confirmar «No puedo llevarla»** (`deal-accept / decline-confirm`, `decline-waiting` y `decline-failed`) son de `contract-photo/deal-decline/deal-decline.md`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
