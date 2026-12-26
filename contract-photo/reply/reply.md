# Responder a un «se busca»

Identificador: `reply`. Es una pantalla, no un componente UI.

## Para qué sirve

Quien tiene la pieza dice cuál es, cómo es, cuánto pide y dónde avisarle. No se identifica.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top` / `back`. La vuelta lleva a la página pública, «Se busca» y la pieza |
| El aviso | `Notice`, tipo `error`. Solo en `failed`. Va lo primero |
| Para qué es | Un párrafo `body`: el día, la sala, la ciudad y las especificaciones que se piden |
| Qué pieza tienes | `TextField`, variante `text` |
| Las especificaciones | `TextField`, variante `textarea` |
| Cuánto pides | `TextField`, variante `amount`. Su caja no crece con el ancho |
| Tu correo | `TextField`, variante `text`, y una línea `body` que dice quién no lo ve |
| ¿Te conocen? | Un grupo con su pregunta y una `Option` de tipo `checkbox` |
| La línea y su enlace | «La línea junto al botón y el enlace», en `contract-photo/data-policy/data-policy.md`. Lo último del contenido, justo antes de la acción |
| La acción | `Button`, `primary`, «Enviar la respuesta» |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto.
- **El contenido lleva `space.page.inline` a cada lado.**

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `empty` | Vacío | Así llega | Cada campo, con su ejemplo |
| `filled` | Relleno | Se ha escrito todo | Nada se comprueba mientras se escribe |
| `error` | Con errores | Se pulsa la acción con algo vacío o mal escrito | Cada error, junto a su campo |
| `waiting` | Esperando | Tras pulsar la acción | El botón en `waiting`, con «Enviando…» |
| `failed` | No se ha podido enviar | El envío falla | El aviso de error, arriba |

- **Se comprueba al pulsar la acción, no antes.** Decidido en la pregunta 137 del plan.
- **Con errores, el foco va al primer campo con error,** y lo escrito sigue en su sitio.
- **Mientras espera, el botón dice lo que pasa y no se puede volver a pulsar.** Es el estado `waiting` del botón.
- **Si no se ha podido guardar, el aviso de error va arriba y el foco va a él.** Lo escrito no se pierde.
- **Todo es obligatorio menos decir si te conocen.** Es un dato, no un requisito.
- **En `error` no se ve la moneda del importe, y en `empty` el ejemplo del área de texto y del importe está pintado a mano:** el componente solo tiene esos dos campos rellenos. Al construir son los mismos campos, con su moneda, en su estado.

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
- **El correo es de tipo correo,** con su teclado y su autocompletado.
- **La línea de debajo del correo se enlaza al campo** con `aria-describedby`.

## Textos

| Qué | Texto |
|---|---|
| Título | «Responder» |
| Para qué es | «Para el sábado 19 de diciembre, en La sala, Vitoria-Gasteiz. Piden: 4×10, a 8 Ω.» |
| Campos | «Qué pieza tienes», «Especificaciones», «Cuánto pides» y «Tu correo» |
| Ejemplos | «Por ejemplo, pantalla de bajo 4×10», «Modelo, medidas y estado», «40» y «Por ejemplo, ana@correo.es» |
| Debajo del correo | «No se lo enseñamos a otros usuarios.» |
| El aval | «¿Te conocen?» y «Sí, alguien del cartel me conoce» |
| Errores | «Escribe qué pieza tienes.», «Escribe cómo es: modelo, medidas y estado.», «Escribe cuánto pides, en euros.» y «A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.» |
| Línea junto al botón | «David Vivó, responsable de bookliner, guarda tu correo para avisarte si te eligen. Puedes pedir verlo, corregirlo o borrarlo.» |
| Enlace a la política | «Qué hacemos con tus datos» |
| Acción | «Enviar la respuesta»; mientras espera, «Enviando…» |
| Aviso si falla | «No se ha podido enviar la respuesta. Lo escrito sigue aquí: vuelve a intentarlo.» |

- **Los nombres de personas, bandas y salas, el correo, el teléfono, la dirección y las fechas de las capturas son de muestra.**

## Requisitos propios

- No pide identificarse, ni nombre, ni teléfono.

## Lo que no hace

- No deja cambiar una respuesta ya enviada.
- No dice qué pasa si el «se busca» se cierra mientras se escribe: no está dibujado, y se pregunta en el ticket.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 5 · #41 · el «se busca», la respuesta y la tarjeta», `03a46d67-49b0-8045-8009-19a89d5d1e3a`, del archivo de Penpot que dice `contract-photo/README.md`. Cada tablero se llama `reply / <estado>`, y los de tablet y escritorio añaden ` / tablet` o ` / desktop`. Los tres de `filled` están en la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`.

| Estado | Ancho | Identificador del nodo | De día | De noche |
|---|---|---|---|---|
| `empty` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f1f4847a35` | ![](captures/empty.light.png) | ![](captures/empty.dark.png) |
| `filled` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26de12d2c6da` | Sin captura | Sin captura |
| `error` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f204be9291` | ![](captures/error.light.png) | ![](captures/error.dark.png) |
| `waiting` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f20f34c054` | ![](captures/waiting.light.png) | ![](captures/waiting.dark.png) |
| `failed` | Móvil, 390 px | `03a46d67-49b0-8045-8009-19f24bb2a35b` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `filled` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26de12d2c6b0` | Sin captura | Sin captura |
| `filled` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26de12d2bdae` | Sin captura | Sin captura |

- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **Los tres anchos están dibujados en un solo estado.** Los demás estados se construyen igual en los tres.
- **El dibujo de los demás estados es anterior a la línea,** que se coloca igual. Además, llevan bajo el correo la ayuda antigua: vale la de «Textos». Sus capturas, igual.
- **Los ficheros `filled` de `captures/` son de los nodos anteriores,** sin la línea y con la ayuda antigua: `03a46d67-49b0-8045-8009-19d0d7f8fa67`, `03a46d67-49b0-8045-8009-19d10b2894dd` y `03a46d67-49b0-8045-8009-19d11726c8f1`.
- **El texto al 200 % no está dibujado:** se comprueba al construir.
