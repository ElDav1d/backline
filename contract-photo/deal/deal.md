# La página del trato

Identificador: `deal`. Es una pantalla, no un componente UI.

**Es la misma pantalla que `contract-photo/deal-outcome/deal-outcome.md`, en otra etapa.** Esta ficha cubre la página desde que se cierra el trato hasta el día del concierto. Desde el día siguiente, la misma página deja de enseñar las horas y pide el resultado: está en esa otra ficha.

## Para qué sirve

Es donde cada parte ve en qué punto está el trato y qué le toca hacer. Quien alquila ve lo que le toca y las horas que reconfirma; quien organiza, su acción y lo que paga cada banda. Cada parte ve lo suyo. Decidido en las preguntas 166 y 188 del plan.

La página dice tres niveles, de lo más importante a lo menos: lo que toca (la etiqueta, una frase con el trato en sus términos y la única acción), lo que hace falta el día (las horas, la dirección y el teléfono de la otra parte) y todo lo acordado, en un desplegable de la misma página.

Se llega al cerrarse el trato (`contract-photo/deal-accept/deal-accept.md`) y desde los correos del trato. Los correos son texto, sin diseño de interfaz (pregunta 199), y su asunto sigue la pregunta 187: no son esta pantalla.

Quien organiza fija los horarios y los cambia en `contract-photo/deal-times/deal-times.md`. Cualquiera de las dos partes cancela en `contract-photo/deal-cancel/deal-cancel.md`, hasta el día del concierto incluido.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top`. El título es el nombre de la pieza. Quien organiza lleva `back`, con la vuelta a la hoja y el nombre de la sala. Quien alquila lleva `no-back` |
| El aviso | `Notice`. Va lo primero. Dice de cuándo son los datos, también con conexión: `info` si la hay y `tension` si no. En `to-reconfirm-failed`, `failed` y `organizer-failed`, en su sitio va el de tipo `error`: nunca hay dos |
| La etiqueta | `StatusLabel`: una de las cuatro palabras del trato |
| Lo que toca | Una frase en `strong` y, debajo, un párrafo `body` con el trato en sus términos |
| Las horas | Dos `Datum` de tipo `plain`, cuando ya hay horarios y el día no ha llegado a «Reconfirmado» |
| «Para el día» | Solo reconfirmado, quien alquila. Un título de sección, las dos horas, la dirección y el teléfono de quien organiza, en `Datum` de tipo `link` |
| A quién llamar | Quien organiza: un `Datum` de tipo `link`, con el teléfono de quien alquila y «Llamar» |
| «Todo lo acordado» | Un desplegable: `contract-photo/disclosure/disclosure.md` |
| Las acciones | Un `Button` secundario, «Cancelar el trato», si el trato sigue en pie |
| La barra de abajo | `PageBar`, `bottom` / `one-action`, con la acción del estado, si la hay |

- **El hueco entre bloques es `space.page.gap`,** y entre un título de sección y lo suyo, `space.text.gap`, como dice la ficha del texto. El hueco entre dos acciones es `space.bar.gap`.
- **El contenido lleva `space.page.inline` a cada lado.**
- **La etiqueta lleva una de cuatro palabras,** decididas en la pregunta 166:

| Palabra | Nivel | Cuándo |
|---|---|---|
| «Cerrado» | `none`, calma | Todavía no hay horarios |
| «Sin reconfirmar» | `pending` | Hay horarios y quien alquila no ha reconfirmado |
| «Reconfirmado» | `solved`, con el disco con el visto en el color de calma | Quien alquila ha reconfirmado |
| «Cancelado» | `urgent`, con el aspa | Cancelado, también para quien alquila |

## Estados de la pantalla

Cada estado lo ve una de las dos partes, salvo `offline`, que lo ven las dos sobre el estado en que esté el trato. La columna «Quién» lo dice. El identificador de quien organiza lleva el prefijo `organizer-`; el de quien alquila no lleva ninguno, salvo `supplier-done`.

| Identificador | Quién | Estado | Cuándo | Cómo se ve |
|---|---|---|---|---|
| `closed` | Alquila | Cerrado | Se cerró el trato y no hay horarios | Etiqueta «Cerrado». La frase dice que quien organiza fijará las horas unos días antes y que llegará un correo para reconfirmarlas. Sin barra: no hay nada que hacer. «Cancelar el trato» |
| `to-reconfirm` | Alquila | Sin reconfirmar | Hay horarios | Etiqueta «Sin reconfirmar». La frase dice hasta cuándo reconfirmar y que, si no, el trato se cancela. Las horas. «Reconfirmar» en la barra |
| `to-reconfirm-waiting` | Alquila | Reconfirmando | Tras pulsar «Reconfirmar» | El botón de la barra espera y dice «Reconfirmando…». Es un toque, sin pantalla de confirmar |
| `to-reconfirm-failed` | Alquila | No se ha podido reconfirmar | Falla la reconfirmación | El aviso de error arriba. El trato sigue «Sin reconfirmar» y se puede reintentar |
| `to-reconfirm-again` | Alquila | Sin reconfirmar, tras un cambio de hora | Quien organiza cambia una hora después de reconfirmar (pregunta 186) | Como `to-reconfirm`, con la hora nueva y sin plazo. La frase dice quién la cambió y que se reconfirma la nueva o se cancela el trato. No se cancela por silencio |
| `reconfirmed` | Alquila | Reconfirmado | Reconfirmó | Etiqueta «Reconfirmado», el modo del día: «Para el día» con las horas, la dirección y a quién llamar. Sin barra. «Cancelar el trato» |
| `reconfirmed-open` | Alquila | Reconfirmado, con el desplegable abierto | Abrió «Todo lo acordado» | «Todo lo acordado», abierto, con lo acordado en cuatro bloques: la pieza, entrega y recogida, el dinero y las dos partes. «Para el día» se omite en esta muestra |
| `not-reconfirmed` | Alquila | Cancelado por no reconfirmar | Pasó el plazo sin reconfirmar | Etiqueta «Cancelado». La frase dice que no reconfirmó y que ya no hace falta llevar la pieza. No nombra el plan B (pregunta 188). Sin acciones |
| `cancelled` | Alquila | Cancelado por quien organiza | Quien organiza canceló | Etiqueta «Cancelado». Dice quién canceló y cuándo, y que ya no hace falta llevar la pieza. Sin acciones |
| `supplier-done` | Alquila | Cancelado por quien alquila | Acaba de cancelar, en `contract-photo/deal-cancel/deal-cancel.md` | Como `cancelled`: dice que cancelaste tú, cuándo y que la otra parte ya lo sabe |
| `failed` | Alquila | No se ha podido cargar | La página no llega | El aviso de error y «Volver a intentarlo». Sin etiqueta, sin el trato y sin barra de abajo. Como la hoja y el «se busca» |
| `organizer-closed` | Organiza | Cerrado | Se cerró el trato y no hay horarios | Etiqueta «Cerrado». La frase pide fijar los horarios. Quién alquila, con su teléfono. «Fijar los horarios», principal, en la barra |
| `organizer-to-reconfirm` | Organiza | Sin reconfirmar | Fijó los horarios | Las horas, y que quien alquila puede reconfirmar hasta el día del plazo y que, si no, entra el plan B. La barra lleva «Cambiar los horarios», secundario: no hay acción principal, espera. Lleva al estado `change-to-reconfirm` de `contract-photo/deal-times/deal-times.md` |
| `organizer-to-reconfirm-again` | Organiza | Sin reconfirmar, tras un cambio de hora | Cambió una hora después de reconfirmar (pregunta 186) | La frase dice que quien alquila todavía no ha reconfirmado la nueva y que, si no contesta, lo llame. Sin plazo |
| `organizer-reconfirmed` | Organiza | Reconfirmado | Quien alquila reconfirmó | Etiqueta «Reconfirmado». Dice quién reconfirmó y cuándo. Todavía puede cambiar una hora |
| `organizer-not-reconfirmed` | Organiza | Cancelado por no reconfirmar | Pasó el plazo sin reconfirmar | Etiqueta «Cancelado». Entra el plan B, con qué se toca, y se avisa a las bandas. «Publicar otro «se busca»» en la barra |
| `organizer-cancelled` | Organiza | Cancelado por quien alquila | Quien alquila canceló | Como `organizer-not-reconfirmed`, con la frase de quién canceló y cuándo |
| `organizer-done` | Organiza | Cancelado por quien organiza | Acaba de cancelar | Como `organizer-cancelled`: dice que cancelaste tú, cuándo y que la otra parte ya lo sabe |
| `organizer-failed` | Organiza | No se ha podido cargar | La página no llega | Como `failed`, con la vuelta a la sala |
| `to-reconfirm-tablet` | Alquila | Sin reconfirmar | | El de móvil, en tablet |
| `reconfirmed-tablet` | Alquila | Reconfirmado | | El de móvil, en tablet |
| `organizer-closed-tablet` | Organiza | Cerrado | | El de móvil, en tablet |
| `organizer-to-reconfirm-tablet` | Organiza | Sin reconfirmar | | El de móvil, en tablet |
| `to-reconfirm-desktop` | Alquila | Sin reconfirmar | | El de móvil, en escritorio. «Reconfirmar» va bajo su plazo, no al final (pregunta 167) |
| `reconfirmed-desktop` | Alquila | Reconfirmado | | El de móvil, en escritorio |
| `organizer-closed-desktop` | Organiza | Cerrado | | El de móvil, en escritorio. «Fijar los horarios» y «Cancelar el trato» van juntos al final, la principal primero |
| `organizer-to-reconfirm-desktop` | Organiza | Sin reconfirmar | | El de móvil, en escritorio. «Cambiar los horarios» y «Cancelar el trato» van juntos al final, los dos secundarios |
| `failed-tablet` | Alquila | No se ha podido cargar | | El de móvil, en tablet |
| `organizer-failed-tablet` | Organiza | No se ha podido cargar | | El de móvil, en tablet |
| `failed-desktop` | Alquila | No se ha podido cargar | | El de móvil, en escritorio. «Volver a intentarlo» va bajo el aviso, a la izquierda |
| `organizer-failed-desktop` | Organiza | No se ha podido cargar | | El de móvil, en escritorio. «Volver a intentarlo» va bajo el aviso, a la izquierda |
| `offline` | Las dos | Sin conexión | No hay conexión y hay datos guardados en el teléfono | El aviso de tensión dice de cuándo son los datos y que pueden haber cambiado. El resto no cambia y las acciones siguen. Dibujado sobre `reconfirmed`, el estado que se lee el día del concierto |
| `offline-tablet` | Las dos | Sin conexión | | El de móvil, en tablet |
| `offline-desktop` | Las dos | Sin conexión | | El de móvil, en escritorio |

- **Los tres «Cancelado» de cada parte son el mismo estado con tres causas:** el otro canceló, no se reconfirmó, o cancelaste tú. El dibujo cambia solo la frase. Se registran los tres, porque cada uno dice una cosa distinta.
- **Un «Cancelado» no se puede deshacer.** No lleva acciones, salvo, para quien organiza, «Publicar otro «se busca»», si queda margen. Entra el plan B.
- **«Cancelar el trato» está en todos los estados de un trato en pie,** hasta el día del concierto incluido. Lleva a `contract-photo/deal-cancel/deal-cancel.md`. Es un botón secundario, aunque lleve a otra pantalla (pregunta 184).
- **Un cambio de hora después de reconfirmar devuelve el trato a «Sin reconfirmar»** (pregunta 186). Es igual el día del concierto: no hay excepción ni pantalla propia (pregunta 197). Si quien alquila no contesta, el trato no se cancela: quien organiza lo ve «Sin reconfirmar» y llama.
- **Lo que lee quien alquila no nombra el plan B:** dice la fecha límite y que, si no reconfirma, el trato se cancela. El plan B solo aparece para quien organiza. Decidido por David el 18 de diciembre, en la pregunta 188.
- **Quien organiza no tiene acción principal** una vez fijados los horarios: «Cambiar los horarios» es un botón secundario en la barra (pregunta 189).
- **Desde el día siguiente al concierto,** la misma página pasa a `contract-photo/deal-outcome/deal-outcome.md`.
- **«No se ha podido cargar» es el de toda la página, el de cualquier etapa:** también vale desde el día siguiente al concierto, en `contract-photo/deal-outcome/deal-outcome.md`, porque es la misma página y se carga igual. No es el de «Sin conexión», con la hora de la última actualización: ese sale cuando hay algo guardado, y es el estado `offline`.

## Los tres anchos

| Ancho | Desde | Cómo se ve |
|---|---|---|
| Móvil | 0 | La columna ocupa todo el ancho, con `space.page.inline` a cada lado. La acción del estado va en la barra de abajo, fija |
| Tablet | 0, es el mismo diseño | Igual que en móvil: la columna no tiene tope. La acción, en la barra fija |
| Escritorio | `size.breakpoint.desktop`, 1024 px | La cabecera de producto y la columna de `size.column`, 576 px, centrada. No hay barra: las acciones van bajo el contenido, a la izquierda, la principal primero |

- **Solo hay un punto de corte.** Los anchos de 390, 768 y 1280 px son los de las capturas, no puntos de corte.
- **La columna no cambia de orden ni de estructura** de un ancho a otro.
- **El aviso va en el mismo sitio en los tres.** En escritorio ocupa la columna, bajo la cabecera y la barra.
- **Una excepción en escritorio, la de la pregunta 167:** en `to-reconfirm`, «Reconfirmar» va justo bajo la frase que lo pide, y «Cancelar el trato» queda al final. David dijo que es una heurística, no una regla: se hace porque mejora la experiencia y sale barata.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.
- **Los anchos de tablet y escritorio están dibujados en siete estados:** `to-reconfirm`, `reconfirmed`, `organizer-closed`, `organizer-to-reconfirm`, `failed`, `organizer-failed` y `offline`. Los demás se construyen igual.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El aviso de `to-reconfirm-failed` recibe el foco,** como el de los fallos de `contract-photo/wanted/wanted.md`.
- **Un lector de pantalla anuncia el paso a «Sin conexión» y la vuelta,** no cada cambio de hora. Ver «Leer sin cobertura», en `contract-photo/README.md`.
- **El estado se dice con la palabra de la etiqueta,** no solo con su forma o su color.
- **El desplegable se abre y se cierra con teclado,** como dice `contract-photo/disclosure/disclosure.md`. Se lee igual sin conexión.
- **Llamar y abrir el mapa son enlaces** del dato con su rótulo: `contract-photo/datum/datum.md`.

## Textos

| Qué | Texto |
|---|---|
| Título | El nombre de la pieza |
| Vuelta, quien organiza | El nombre de la sala |
| Palabras de la etiqueta | «Cerrado», «Sin reconfirmar», «Reconfirmado», «Cancelado» |
| Cerrado, alquila | «Ana fijará las horas unos días antes, y te llegará un correo para reconfirmarlas.» |
| Cerrado, organiza | «Fija los horarios para que Juan pueda reconfirmar.» |
| Sin reconfirmar, alquila | «Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se cancela.» |
| Sin reconfirmar, organiza | «Juan puede reconfirmar hasta el jueves 17 de diciembre. Si no, el trato se cancela y entra el plan B.» |
| Tras un cambio de hora, alquila | «Ana ha cambiado la hora de entrega. Reconfirma la nueva, o cancela el trato si no puedes.» |
| Tras un cambio de hora, organiza | «Has cambiado la hora de entrega y Juan todavía no ha reconfirmado la nueva. Si no contesta, llámalo.» |
| Reconfirmado, organiza | «Juan reconfirmó el miércoles 16 de diciembre.» |
| El trato, alquila | «Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.» |
| El trato, organiza | «Juan trae su pantalla de bajo el sábado 19 de diciembre. Pagáis 40 € en mano: 20 € La primera banda y 20 € La segunda banda.» |
| Rótulos de las horas | «Entregas a las» y «Recoges a las» para quien alquila; «Entrega a las» y «Recoge a las» para quien organiza |
| El día | «Para el día», «Dirección» y «Abrir en el mapa», «Ana, que organiza» y «Llamar»; para quien organiza, «Juan, que alquila» y «Llamar» |
| El desplegable | «Todo lo acordado» y, cerrado, «La pieza, el dinero, la recogida y quién aceptó» |
| Cancelado por no reconfirmar, alquila | «No reconfirmaste hasta el jueves 17 de diciembre y el trato se canceló: ya no hace falta que lleves tu pantalla de bajo.» |
| Cancelado por no reconfirmar, organiza | «Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se canceló. Entra el plan B: tocar con la pantalla que hay en la sala.» y «La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».» |
| Cancelado por la otra parte | «Ana canceló el trato el martes 15 de diciembre: ya no hace falta que lleves tu pantalla de bajo.» y, para quien organiza, «Juan canceló el trato el martes 15 de diciembre. Entra el plan B: tocar con la pantalla que hay en la sala.» con la misma segunda frase |
| Cancelado por quien lo mira | «Cancelaste el trato el martes 15 de diciembre y Ana ya lo sabe: no hace falta que lleves tu pantalla de bajo.» y, para quien organiza, «Cancelaste el trato el martes 15 de diciembre y Juan ya lo sabe. Entra el plan B: tocar con la pantalla que hay en la sala.» |
| Acciones | «Reconfirmar», «Fijar los horarios», «Cambiar los horarios», «Cancelar el trato», «Publicar otro «se busca»», «Volver a intentarlo» |
| Mientras espera | «Reconfirmando…» |
| Aviso si no se reconfirma | «No se ha podido reconfirmar. Vuelve a intentarlo.» |
| Aviso si no carga | «No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.» |
| Aviso de la última actualización y de sin conexión | Los de la tabla de «Leer sin cobertura», en `contract-photo/README.md` |

- **Los nombres de personas, bandas y salas, el teléfono, la dirección, los precios y las fechas de las capturas son de muestra.**

## Requisitos propios

- Cada parte ve solo lo suyo: el plan B no se le dice a quien alquila.
- El trato lleva el nombre y el teléfono de cada parte (pregunta 180).

## Lo que no hace

- No pide motivo al cancelar, y no distingue una cancelación tardía: el trato ya guarda quién y cuándo (pregunta 191).
- No tiene excepción el día del concierto (pregunta 197).
- No dibuja los estados de espera ni de fallo de lo que no se hace en esta página: fijar y cambiar los horarios y cancelar tienen su propia pantalla.
- No está dibujado en tablet ni en escritorio «Cancelado», «Cerrado» de quien alquila ni el desplegable abierto.
- La página de quien alquila no lleva vuelta atrás, y no está dibujado a dónde se va desde ella.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- **Ningún texto fijo pone artículo, «otra» ni un adjetivo concordado delante del nombre de la pieza:** se usa «tu», «su» o «tu «se busca» de…». Los pronombres de «la pieza» y el plan B, «tocar con la pantalla que hay en la sala», se quedan como están. Decidido en la pregunta 219 del plan.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`. Vienen de tres láminas: la 5, la 8 y la 9. Los dos de quien cancela, `supplier-done` y `organizer-done`, son de la lámina 9 y se llaman `cancel / …`; los demás se llaman `deal / …`. Los de la 5 se llaman `… / v2`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `to-reconfirm` | Móvil, 390 px | `deal / to-reconfirm / v2` | `d43af1ae-e64b-804b-8009-1c299e4b80b6` | ![](captures/to-reconfirm.light.png) | ![](captures/to-reconfirm.dark.png) |
| `to-reconfirm-waiting` | Móvil, 390 px | `deal / to-reconfirm / waiting` | `bc8d00ff-0fd3-8012-8009-1d6ba50bb4a7` | ![](captures/to-reconfirm-waiting.light.png) | ![](captures/to-reconfirm-waiting.dark.png) |
| `to-reconfirm-failed` | Móvil, 390 px | `deal / to-reconfirm / failed` | `bc8d00ff-0fd3-8012-8009-1d6c61f90f35` | ![](captures/to-reconfirm-failed.light.png) | ![](captures/to-reconfirm-failed.dark.png) |
| `to-reconfirm-again` | Móvil, 390 px | `deal / to-reconfirm-again` | `bc8d00ff-0fd3-8012-8009-1d6cacf7cd69` | ![](captures/to-reconfirm-again.light.png) | ![](captures/to-reconfirm-again.dark.png) |
| `not-reconfirmed` | Móvil, 390 px | `deal / not-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d6cf7c5c217` | ![](captures/not-reconfirmed.light.png) | ![](captures/not-reconfirmed.dark.png) |
| `reconfirmed` | Móvil, 390 px | `deal / reconfirmed / v2` | `d43af1ae-e64b-804b-8009-1c29b03ae55a` | ![](captures/reconfirmed.light.png) | ![](captures/reconfirmed.dark.png) |
| `reconfirmed-open` | Móvil, 390 px | `deal / reconfirmed / v2 / open` | `bc8d00ff-0fd3-8012-8009-1c30a99f7c99` | ![](captures/reconfirmed-open.light.png) | ![](captures/reconfirmed-open.dark.png) |
| `closed` | Móvil, 390 px | `deal / closed / v2` | `bc8d00ff-0fd3-8012-8009-1d4bb878d417` | ![](captures/closed.light.png) | ![](captures/closed.dark.png) |
| `cancelled` | Móvil, 390 px | `deal / cancelled / v2` | `bc8d00ff-0fd3-8012-8009-1d4bb8eb5dc1` | ![](captures/cancelled.light.png) | ![](captures/cancelled.dark.png) |
| `supplier-done` | Móvil, 390 px | `cancel / supplier-done` | `bc8d00ff-0fd3-8012-8009-1d73b90bacf5` | ![](captures/supplier-done.light.png) | ![](captures/supplier-done.dark.png) |
| `organizer-closed` | Móvil, 390 px | `deal / organizer-closed / v2` | `d43af1ae-e64b-804b-8009-1c29e672661f` | ![](captures/organizer-closed.light.png) | ![](captures/organizer-closed.dark.png) |
| `organizer-to-reconfirm` | Móvil, 390 px | `deal / organizer-to-reconfirm` | `bc8d00ff-0fd3-8012-8009-1d69630b2f88` | ![](captures/organizer-to-reconfirm.light.png) | ![](captures/organizer-to-reconfirm.dark.png) |
| `organizer-to-reconfirm-again` | Móvil, 390 px | `deal / organizer-to-reconfirm-again` | `bc8d00ff-0fd3-8012-8009-1d6af124d5ad` | ![](captures/organizer-to-reconfirm-again.light.png) | ![](captures/organizer-to-reconfirm-again.dark.png) |
| `organizer-reconfirmed` | Móvil, 390 px | `deal / organizer-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d6a84a1980a` | ![](captures/organizer-reconfirmed.light.png) | ![](captures/organizer-reconfirmed.dark.png) |
| `organizer-not-reconfirmed` | Móvil, 390 px | `deal / organizer-not-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d6b395712ec` | ![](captures/organizer-not-reconfirmed.light.png) | ![](captures/organizer-not-reconfirmed.dark.png) |
| `organizer-cancelled` | Móvil, 390 px | `deal / organizer-cancelled / v2` | `bc8d00ff-0fd3-8012-8009-1d4bb93b733c` | ![](captures/organizer-cancelled.light.png) | ![](captures/organizer-cancelled.dark.png) |
| `organizer-done` | Móvil, 390 px | `cancel / organizer-done` | `bc8d00ff-0fd3-8012-8009-1d7515b3c007` | ![](captures/organizer-done.light.png) | ![](captures/organizer-done.dark.png) |
| `to-reconfirm-tablet` | Tablet, 768 px | `deal / to-reconfirm / v2 / tablet` | `bc8d00ff-0fd3-8012-8009-1d4ef1ee6e20` | ![](captures/to-reconfirm-tablet.light.png) | ![](captures/to-reconfirm-tablet.dark.png) |
| `reconfirmed-tablet` | Tablet, 768 px | `deal / reconfirmed / v2 / tablet` | `bc8d00ff-0fd3-8012-8009-1d4f3dffa393` | ![](captures/reconfirmed-tablet.light.png) | ![](captures/reconfirmed-tablet.dark.png) |
| `organizer-closed-tablet` | Tablet, 768 px | `deal / organizer-closed / v2 / tablet` | `bc8d00ff-0fd3-8012-8009-1d4f86dab612` | ![](captures/organizer-closed-tablet.light.png) | ![](captures/organizer-closed-tablet.dark.png) |
| `organizer-to-reconfirm-tablet` | Tablet, 768 px | `deal / organizer-to-reconfirm / tablet` | `bc8d00ff-0fd3-8012-8009-1d9db6046a18` | ![](captures/organizer-to-reconfirm-tablet.light.png) | ![](captures/organizer-to-reconfirm-tablet.dark.png) |
| `to-reconfirm-desktop` | Escritorio, 1280 px | `deal / to-reconfirm / v2 / desktop` | `bc8d00ff-0fd3-8012-8009-1d4fd11bc6a1` | ![](captures/to-reconfirm-desktop.light.png) | ![](captures/to-reconfirm-desktop.dark.png) |
| `reconfirmed-desktop` | Escritorio, 1280 px | `deal / reconfirmed / v2 / desktop` | `bc8d00ff-0fd3-8012-8009-1d50ecead091` | ![](captures/reconfirmed-desktop.light.png) | ![](captures/reconfirmed-desktop.dark.png) |
| `organizer-closed-desktop` | Escritorio, 1280 px | `deal / organizer-closed / v2 / desktop` | `bc8d00ff-0fd3-8012-8009-1d51a263d0d0` | ![](captures/organizer-closed-desktop.light.png) | ![](captures/organizer-closed-desktop.dark.png) |
| `organizer-to-reconfirm-desktop` | Escritorio, 1280 px | `deal / organizer-to-reconfirm / desktop` | `bc8d00ff-0fd3-8012-8009-1d9dc04b3077` | ![](captures/organizer-to-reconfirm-desktop.light.png) | ![](captures/organizer-to-reconfirm-desktop.dark.png) |

- **El desplegable de los tableros no es el componente `Disclosure`:** es un tablero suelto que se llama «Disclosure / closed (propuesta)», y «Disclosure / open (propuesta)» en `reconfirmed-open`. Ninguno de los 38 de la página es una copia de un componente, y el archivo no tiene todavía un componente `Disclosure`. Se construye con `contract-photo/disclosure/disclosure.md`.
- **Las etiquetas de estado son copias desligadas de `StatusLabel`,** salvo las de «Cerrado»: el componente no deja cambiar el pictograma ni el color en una copia. Al construir es la misma etiqueta.
- **El botón de la barra de `organizer-to-reconfirm` es secundario,** dentro de una barra de una acción. La ficha de `PageBar` dice que esa barra lleva el botón principal: es lo que dibuja la foto, y lo decide la pregunta 189.
- **Los seis «Cancelado» de móvil, tres por parte,** son distintos: cambia la frase, según quién canceló o si no se reconfirmó. Ninguno repite a otro, y se registran todos. Los de la lámina 9 (`supplier-done` y `organizer-done`) se comparan con `cancelled` y `organizer-cancelled`, de la lámina 5: la estructura es la misma y la frase dice que cancelaste tú, no la otra parte.
- **Cada nodo está hecho con copias de los componentes del fichero.** Lo que mide cada parte sale de la ficha de su componente.
- **El texto de `organizer-not-reconfirmed` cambió** por la pregunta 219 («Si te da tiempo, puedes publicar otro «se busca».»), pero no su identificador.
- **El texto al 200 % no está dibujado:** se comprueba al construir.


Los seis de «No se ha podido cargar» son de otra página, «Sesión 7 · #273 · el trato que no carga», `15972f73-5460-8090-8009-1f1e888fbe4c`, lámina «1 · El trato que no se pudo cargar». Están hechos con copias de los componentes del fichero, con la misma receta que los demás.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `failed` | Móvil, 390 px | `deal / failed` | `15972f73-5460-8090-8009-1f1e97808940` | ![](captures/failed.light.png) | ![](captures/failed.dark.png) |
| `failed-tablet` | Tablet, 768 px | `deal / failed / tablet` | `15972f73-5460-8090-8009-1f1e9f50bfad` | ![](captures/failed-tablet.light.png) | ![](captures/failed-tablet.dark.png) |
| `failed-desktop` | Escritorio, 1280 px | `deal / failed / desktop` | `15972f73-5460-8090-8009-1f1ea59d702a` | ![](captures/failed-desktop.light.png) | ![](captures/failed-desktop.dark.png) |
| `organizer-failed` | Móvil, 390 px | `deal / organizer-failed` | `15972f73-5460-8090-8009-1f1eacf0c39a` | ![](captures/organizer-failed.light.png) | ![](captures/organizer-failed.dark.png) |
| `organizer-failed-tablet` | Tablet, 768 px | `deal / organizer-failed / tablet` | `15972f73-5460-8090-8009-1f1eb3a48ead` | ![](captures/organizer-failed-tablet.light.png) | ![](captures/organizer-failed-tablet.dark.png) |
| `organizer-failed-desktop` | Escritorio, 1280 px | `deal / organizer-failed / desktop` | `15972f73-5460-8090-8009-1f1eba204c67` | ![](captures/organizer-failed-desktop.light.png) | ![](captures/organizer-failed-desktop.dark.png) |

Los tres de `offline` son de otra página, «Sesión 12 · #60 · leer sin cobertura», `a8eafb66-84d8-80e0-8009-21c78d69cf6d`. `offline` es una copia de `deal / reconfirmed / v2`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `offline` | Móvil, 390 px | `deal / offline` | `a8eafb66-84d8-80e0-8009-21ca558d3dfa` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `offline-tablet` | Tablet, 768 px | `deal / offline / tablet` | `a8eafb66-84d8-80e0-8009-21ca558d3e24` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `offline-desktop` | Escritorio, 1280 px | `deal / offline / desktop` | `a8eafb66-84d8-80e0-8009-21ca558d3e4e` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **El aviso de tensión de estos tres tableros es una copia desligada de `Notice`:** la herramienta de diseño no deja cambiar el pictograma en una copia del componente. Al construir es el mismo aviso.
- **Los tableros con conexión no se han redibujado y no enseñan el aviso de información.** Va igual, en el mismo sitio.
