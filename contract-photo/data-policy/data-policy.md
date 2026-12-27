# La política de datos

Identificador: `data-policy`. Es una pantalla, no un componente UI.

## Para qué sirve

Dice qué datos se guardan, para qué, cuánto tiempo, quién más los toca y cómo se piden o se borran. Se lee sin identificarse. Decidido en las preguntas 268, 270 y 280 del plan.

**El texto es provisional** y se itera en el #444. **No es consejo legal:** nadie que sepa de leyes lo ha revisado.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La cabecera | `contract-photo/page-header/page-header.md`, en los tres anchos |
| La barra de arriba | `PageBar`, `top` / `no-back`. El título es «Qué hacemos con tus datos», y es el `h1` |
| La entrada | Un párrafo `body` |
| Siete apartados | Cada uno, un título `subheading`, que es un `h2`, y sus párrafos `body` o su lista |
| La fecha | «Última actualización: …», en `body` |

No hay barra de abajo ni acción.

- **El hueco entre apartados es `space.page.gap`.** Entre un título y su texto, y entre párrafos, `space.text.gap`.
- **El contenido lleva `space.page.inline` a cada lado.**

### Las dos listas

Son la de «Qué guardamos y para qué», que son solo sus cinco primeros puntos, y la de «Cuánto tiempo».

- **Cada una es un `ul` sin viñeta visible.** Entre un punto y el siguiente, `space.text.gap`.
- **Cada punto es un párrafo `body`** cuyo comienzo va en el peso `font.weight.strong`.
- **Ese comienzo es un rótulo, no un `strong` semántico.** Ver `contract-photo/text/text.md`.
- **Llevan `role="list"`,** porque con `list-style: none` Safari con VoiceOver deja de anunciar la lista.

### El correo

Es un `Link`, `contract-photo/link/link.md`, en su propia línea, debajo de «David Vivó. Escríbele a». Lleva a `mailto:`.

## Estados de la pantalla

| Identificador | Estado | Cuándo | Cómo se ve |
|---|---|---|---|
| `default` | El único | Siempre | El texto entero |

- **Se llega desde seis sitios:** el pie de «Tus conciertos» y las cinco pantallas de «La línea junto al botón y el enlace».
- **No tiene vuelta atrás:** se vuelve con el navegador.
- **Se lee sin identificarse.**

## Los tres anchos

Es el mismo diseño en los tres.

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La columna mide `size.column`, 576 px, y va centrada |

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de apartado, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **Las dos listas se anuncian como listas.**
- **El nombre del enlace del correo es la dirección.**

## Textos

El comienzo en negrita de un punto de lista es el que va en `font.weight.strong`.

| Qué | Texto |
|---|---|
| Título | «Qué hacemos con tus datos» |
| Entrada | «noroadie sirve para repartir el equipo de un concierto entre las bandas que tocan. Guardamos solo lo que hace falta para eso. No vendemos tus datos ni ponemos publicidad.» |
| Apartado 1 | «Quién responde de ellos» |
| Quién | «David Vivó. Escríbele a» |
| Correo | «dvivoes@yahoo.es» |
| Apartado 2 | «Qué guardamos y para qué» |
| Punto | «**Tu correo,** si te identificas o respondes a un «se busca»: para que entres y para avisarte. No se lo enseñamos a otros usuarios.» |
| Punto | «**El nombre y el teléfono de «A quién llamar»:** para el día del concierto. Los ve quien tenga el enlace de la hoja y quien cierre un trato para ese concierto.» |
| Punto | «**Los nombres que se escriben en la hoja:** para saber quién dijo qué. Los ve quien tenga el enlace.» |
| Punto | «**Lo acordado en un trato,** con el nombre, el correo y el teléfono de quien alquila: para que las dos partes sepan a qué se comprometieron. El correo no se lo enseñamos a la otra parte. Lo demás solo lo ven ellas.» |
| Punto | «**La dirección de internet (IP) desde la que pides un código:** para frenar abusos.» |
| Párrafo | «Usamos tus datos para darte el servicio que pides. Los de otras personas que se escriben en la hoja, y la IP, por interés legítimo: organizar el concierto y frenar abusos.» |
| Párrafo | «Sin correo no puedes entrar ni responder. Sin teléfono no puedes aceptar un trato.» |
| Apartado 3 | «Si otra persona escribió tus datos» |
| Párrafo | «Nos los dio quien rellenó la hoja del concierto. Tienes los mismos derechos que si los hubieras escrito tú. Si vas a escribir los de otra persona, avísala antes.» |
| Apartado 4 | «Cuánto tiempo» |
| Punto | «**La hoja, sus respuestas y sus tratos:** un año después del concierto, por si hay que aclarar algo de un trato.» |
| Punto | «**El correo de una respuesta no elegida:** hasta que se cierra el «se busca». Si nadie lo cierra, lo mismo que la hoja.» |
| Punto | «**La IP:** dos días como mucho.» |
| Punto | «**El correo con el que entras:** hasta que nos pidas borrarlo. Tu sesión se cierra sola a los 30 días sin usarla.» |
| Apartado 5 | «Quién más los toca» |
| Párrafo | «Las empresas que nos dan el servicio: Vercel (la web), Render y Neon (donde se procesan y se guardan los datos), Sentry (que nos avisa de los errores) y la que envía los correos. Algunas son de Estados Unidos y pueden tratar datos allí.» |
| Apartado 6 | «Tus derechos» |
| Párrafo | «Escríbenos para ver tus datos, corregirlos, llevártelos, limitar su uso, oponerte a que los usemos o pedir que los borremos. Contestamos en un mes como máximo. Si crees que no lo hemos hecho bien, puedes reclamar ante la Agencia Española de Protección de Datos.» |
| Apartado 7 | «Lo que se queda en tu navegador» |
| Párrafo | «Una cookie, solo para mantener tu sesión. También una copia de lo que has abierto, para leerlo sin cobertura. Si compartes el navegador, borra los datos de esta web al terminar. No hay cookies de publicidad ni de seguimiento.» |
| Fecha | «Última actualización: 27 de diciembre de 2026» |

## La línea junto al botón y el enlace

Es un párrafo `body` y, debajo, un `Link`, «Qué hacemos con tus datos», separados por `space.text.gap`.

- **Va lo último del contenido,** y siempre justo antes de la acción. Al aceptar el trato, antes de «No puedo llevarla».
- **El enlace se abre en la misma pestaña.**
- **En «Tus conciertos» va solo el enlace.**

| Pantalla | Texto de la línea |
|---|---|
| Identificarse, `identify-email` | «David Vivó, responsable de noroadie, guarda tu correo para que puedas entrar. Puedes pedir verlo, corregirlo o borrarlo.» |
| Responder, `reply` | «David Vivó, responsable de noroadie, guarda tu correo para avisarte si te eligen. Puedes pedir verlo, corregirlo o borrarlo.» |
| Añadir un concierto, `gig-sheet-create` | «David Vivó, responsable de noroadie, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.» |
| Decir quién eres, `gig-sheet-who` | «David Vivó, responsable de noroadie, guarda tu nombre y tu papel para que se sepa quién dijo qué. Puedes pedir verlos, corregirlos o borrarlos.» |
| Aceptar el trato, `deal-accept` | «David Vivó, responsable de noroadie, guarda tu nombre, tu correo y tu teléfono para este trato. Puedes pedir verlos, corregirlos o borrarlos.» |

## Requisitos propios

- El texto entero se lee sin identificarse.

## Lo que no hace

- No tiene vuelta atrás, ni barra de abajo, ni acción.
- No pide aceptar nada ni lleva aviso de cookies.
- No está en el pie de todas las pantallas, ni en la página pública del «se busca».
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 15 · #418 · la política de datos», `8603e8a8-9aba-808f-8009-26dc0f72ca08`, del archivo de Penpot que dice `contract-photo/README.md`. El de móvil se llama `data-policy`, y los otros dos, `data-policy / tablet` y `data-policy / desktop`.

| Estado | Ancho | Identificador del nodo |
|---|---|---|
| `default` | Móvil, 390 px | `8603e8a8-9aba-808f-8009-26df1aa9a6f6` |
| `default` | Tablet, 768 px | `8603e8a8-9aba-808f-8009-26df1bd24066` |
| `default` | Escritorio, 1280 px | `8603e8a8-9aba-808f-8009-26df1ca964c0` |

- **No hay capturas:** se sacan al implementar la vista (pregunta 208 del plan).
- **El ancho de 320 px y el texto al 200 % no están dibujados:** se comprueban al construir.
