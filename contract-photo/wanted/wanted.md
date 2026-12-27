# El «se busca», visto por quien organiza

Identificador: `wanted`. Es una pantalla, no un componente UI.

## Para qué sirve

Es donde quien organiza sigue un «se busca» publicado: comparte el enlace, ve las respuestas, cambia la fecha límite o el plan B y lo cierra sin elegir a nadie. Se llega desde su pieza en la hoja. Decidido en la pregunta 147 del plan.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la hoja, con el nombre de la sala |
| El aviso | `Notice`. De tipo `error` en `close-failed` y en `failed`; de tipo `tension` en `expired-with-replies`. Va lo primero |
| La etiqueta | `StatusLabel`: «Se busca», `pending`, o «Nadie respondió», `urgent` y con la raya |
| Hasta cuándo y el plan B | La fecha límite en `strong`, el plan B en `body` y un `Link` para cambiarlos |
| «Que lo vea quien pueda tenerla» | Un título de sección, un párrafo `body` y un `Button`, «Compartir el enlace» |
| Las respuestas | Un título de sección con cuántas hay y una `ListRow` de tipo `link` por respuesta, sin etiqueta salvo la elegida, que lleva `StatusLabel` «Elegida», `pending`. Sin ninguna, un `Notice` de tipo `tension` |
| Cerrar | Un `Button`, `secondary`, «Cerrar el «se busca» sin elegir». Es el último de la pantalla y lleva a la pantalla de confirmar. Decidido en la pregunta 184 |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `no-replies` | Sin respuestas | Recién publicado | «Compartir el enlace» es `primary`: es lo único que hay que hacer. El aviso de tensión dice que nadie ha respondido |
| `with-replies` | Con respuestas | Ha llegado alguna | «Compartir el enlace» pasa a `secondary`. Una fila por respuesta |
| `with-chosen` | Con una respuesta elegida | Quien organiza ha elegido una y quien alquila no ha aceptado | Como `with-replies`, y la fila elegida lleva la etiqueta «Elegida». Las demás filas, sin etiqueta |
| `expired-no-replies` | Vencido, sin respuestas | Pasó la fecha límite y nadie respondió | La etiqueta «Nadie respondió». El plan B que entra y «Publicar otro «se busca»» |
| `expired-with-replies` | Vencido, con respuestas | Pasó la fecha límite sin trato | El aviso de tensión, en lugar de la etiqueta. Las respuestas se leen, y ya no se pueden elegir |
| `close-failed` | No se ha podido cerrar | Falla el cierre confirmado en `contract-photo/wanted-close/wanted-close.md` | El aviso de error, arriba. Todo sigue abierto |
| `failed` | No se ha podido cargar | El «se busca» no llega | El aviso de error y «Volver a intentarlo» |

- **«Cerrar el «se busca» sin elegir» es un botón secundario, no un enlace.** Todo lo que acaba en una acción es un botón, aunque pase antes por una pantalla de confirmar. Decidido por David el 17 de diciembre, en la pregunta 184. Es secundario en todos los estados en que sale, también en `no-replies`, donde «Compartir el enlace» es el principal. Mide lo que su texto más su relleno, no el ancho de la columna, y va en la columna, sin barra de abajo.
- **Las respuestas no llevan etiqueta de estado, salvo la elegida.** Decidido en la pregunta 154 del plan; la pregunta 217 la sustituye en parte: la fila elegida lleva `StatusLabel` «Elegida», de tipo `pending`, y las demás siguen sin etiqueta.
- **En `with-chosen`, la etiqueta baja a su línea propia, a la derecha,** porque no cabe junto al dato en el ancho de móvil, como dice `contract-photo/list-row/list-row.md` para ese caso. En Penpot el componente `ListRow` no tiene esa línea, así que esa fila es una copia desligada, como el aviso de `declined` en `contract-photo/reply-detail/reply-detail.md`. Al construir es la misma `ListRow`.
- **Para elegir otra respuesta se abre esa respuesta** y se pulsa «Elegir esta respuesta», sin pantalla de confirmar. Encima del botón se lee que se retira la elección de la otra y que se le dice por correo. Ver `open-other-chosen` en `contract-photo/reply-detail/reply-detail.md`. Decidido en la pregunta 217 del plan.
- **Cada fila lleva al detalle de su respuesta,** que está en `contract-photo/reply-detail/reply-detail.md`.
- **Vencido no se puede cambiar, ni elegir, ni cerrar.** Si queda margen, se publica otro.
- **Un vencido con respuestas no tiene palabra de estado.** Decidido «de momento» en la pregunta 159 del plan. Qué etiqueta lleva su pieza en la hoja está abierto.
- **En `expired-no-replies`, la etiqueta es una copia desligada de `StatusLabel`:** el componente no deja cambiar el pictograma en una copia. Al construir es la misma etiqueta.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. No hay barra de abajo: solo se lee |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. No hay barra de abajo: solo se lee. En `with-chosen`, la etiqueta «Elegida» cabe junto al dato y vuelve a su línea: el dato a la izquierda, la etiqueta a la derecha |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada. Tampoco hay barra. En `with-chosen`, la etiqueta «Elegida» va en la línea del dato, como en tablet |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.
- **Un estado nuevo se dibuja en los tres anchos aunque se espere que se vea igual:** no se da por hecho. Decidido por David el 21 de diciembre de 2026.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **Las respuestas son una lista,** con su título.
- **El aviso de `close-failed` recibe el foco.**
- **Compartir, en un ordenador, copia el enlace** y lo dice debajo del botón, con una región de estado, aunque el navegador ofrezca un menú de compartir. El foco se queda en el botón. Es un ordenador si se maneja con ratón o con trackpad, no por su ancho. Decidido por David el 27 de diciembre de 2026, en el #511.
- **En un móvil o en una tablet táctil, compartir abre el menú del dispositivo.** Si no lo ofrece, copia el enlace y lo dice igual.

## Textos

| Qué | Texto |
|---|---|
| Título | El nombre de la pieza |
| Hasta cuándo | «Hasta el sábado 12 de diciembre.» Con su día |
| Plan B | «Plan B:» y una de tres formas (pregunta 257): «La primera banda pone la pieza.», «la sala pone la pieza.» o «se toca con…» y con qué |
| Enlace | «Cambiar la fecha límite o el plan B» |
| Botón de cerrar | «Cerrar el «se busca» sin elegir» |
| Compartir | «Que lo vea quien pueda tenerla», «Envía el enlace a gente de la ciudad. Verán la pieza, el día y la sala, y nada más.» y «Compartir el enlace» |
| Enlace copiado | «Enlace copiado.» |
| Respuestas | «2 respuestas», con su número; con una, «1 respuesta»; sin ninguna, «Respuestas» y «Todavía no ha respondido nadie.» |
| Dato de una respuesta | El precio: «40 €». Si le conocen, «40 €. Le conoce alguien del cartel» |
| Etiqueta de la elegida | «Elegida» |
| Vencido | «El plazo acabó el sábado 12 de diciembre.», «Entra el plan B:» y una de las tres formas del plan B, «Si todavía hay margen, puedes volver a buscarla.» y «Publicar otro «se busca»» |
| Vencido, con respuestas | «Se acabó el plazo sin trato.» y «Ya no se puede elegir ninguna.» |
| Aviso si no se cierra | «No se ha podido cerrar. Sigue abierto: vuelve a intentarlo.» |
| Aviso si no carga | «No se ha podido cargar el «se busca». Comprueba la conexión y vuelve a intentarlo.» |
| Acción si no carga | «Volver a intentarlo» |

- **Las capturas y los nodos todavía dicen el plan B con la forma anterior.** Manda el texto de esta ficha.
- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- El correo de quien respondió no se enseña.

## Lo que no hace

- No deja elegir una respuesta: se elige en el detalle, `contract-photo/reply-detail/reply-detail.md`.
- No deja corregir la pieza. Sin respuestas se puede, y cómo se llega no está dibujado: se pregunta en el ticket.
- No dice cómo lo ve quien solo tiene el enlace de la hoja: no está dibujado.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `wanted / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `no-replies` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19b177226ca9` | ![](captures/no-replies.light.png) | ![](captures/no-replies.dark.png) |
| `with-replies` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19b0f66453f3` | ![](captures/with-replies.light.png) | ![](captures/with-replies.dark.png) |
| `expired-no-replies` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f411623934` | ![](captures/expired-no-replies.light.png) | ![](captures/expired-no-replies.dark.png) |
| `expired-with-replies` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f46557a61f` | ![](captures/expired-with-replies.light.png) | ![](captures/expired-with-replies.dark.png) |
| `close-failed` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f948d29d93` | ![](captures/close-failed.light.png) | ![](captures/close-failed.dark.png) |
| `failed` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f970d76eb2` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `with-chosen` | Móvil, 390 px | `a8eafb66-84d8-80e0-8009-218d46b0b79f` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `with-replies` | Tablet, 768 px | `03a46d67-49b0-8045-8009-19b17fe73ba2` | ![](captures/with-replies-tablet.light.png) | ![](captures/with-replies-tablet.dark.png) |
| `with-chosen` | Tablet, 768 px | `a8eafb66-84d8-80e0-8009-21982ff2097f` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `with-replies` | Escritorio, 1280 px | `03a46d67-49b0-8045-8009-19b18c59e4c6` | ![](captures/with-replies-desktop.light.png) | ![](captures/with-replies-desktop.dark.png) |
| `with-chosen` | Escritorio, 1280 px | `a8eafb66-84d8-80e0-8009-219b2245c3e6` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los cinco tableros que llevan el botón de cerrar** (`no-replies`, `with-replies`, sus dos anchos y `close-failed`) se redibujaron en su sitio el 18 de diciembre, por la pregunta 184, y conservan sus identificadores.
- **Los tres anchos están dibujados en dos estados:** `with-replies` y `with-chosen`. Los demás estados se construyen igual en los tres.
- **`with-chosen` está en la página «Sesión · #274»,** `1842b3ae-03d7-807a-8009-216bf2a44e54`, en la lámina «1 · Elegir una respuesta y el «se busca» con una elegida», rotulada «PROPUESTA» hasta que la PR se fusione. Está en móvil, tablet y escritorio, en la misma lámina, y se dibujó sin dar por hecho que se ve igual (decidido por David el 21 de diciembre de 2026). Es una copia de `with-replies` con la etiqueta «Elegida» en la primera fila de respuesta. En móvil la etiqueta baja a su línea propia, y esa fila es una copia desligada de `ListRow`. En tablet y escritorio cabe junto al dato y vuelve a la línea del dato; ahí la fila sigue siendo una copia desligada, sin `line 3`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
