# La página del trato

Identificador: `deal`. Es una pantalla, no un componente UI.

**Es la misma pantalla que `contract-photo/deal-outcome/deal-outcome.md`, en otra etapa.** Esta ficha cubre la página desde que se cierra el trato hasta el día del concierto. Desde el día siguiente, la misma página deja de enseñar las horas y pide el resultado: está en esa otra ficha.

## Para qué sirve

Es donde cada parte ve en qué punto está el trato y qué le toca hacer. Quien alquila ve lo que le toca y las horas que reconfirma; quien organiza, su acción y lo que paga. Cada parte ve lo suyo. Decidido en las preguntas 166 y 188 del plan.

La página dice tres niveles, de lo más importante a lo menos: lo que toca (la etiqueta, una frase con el trato en sus términos y la única acción), lo que hace falta el día (las horas, la dirección y el teléfono de la otra parte) y todo lo acordado, en un desplegable de la misma página.

Se llega al cerrarse el trato (`contract-photo/deal-accept/deal-accept.md`) y desde los correos del trato. Los correos son texto, sin diseño de interfaz (pregunta 199), y su asunto sigue la pregunta 187: no son esta pantalla.

Quien organiza fija los horarios y los cambia en `contract-photo/deal-times/deal-times.md`. Cualquiera de las dos partes cancela en `contract-photo/deal-cancel/deal-cancel.md`, hasta el día del concierto incluido.

## Anatomía

De arriba abajo. Cada parte es un componente con su ficha en esta carpeta, o un estilo de `contract-photo/text/text.md`.

| Parte | Qué es |
|---|---|
| La barra de arriba | `PageBar`, `top`. El título es el nombre de la pieza; mientras carga y si no carga, «El trato». Quien organiza lleva `back`, con la vuelta a la hoja y el nombre de la sala. Quien alquila lleva `no-back`. En `loading` no hay vuelta |
| El aviso | `Notice`. Va lo primero. Dice de cuándo son los datos, también con conexión: `info` si la hay y `tension` si no. En `to-reconfirm-failed`, `to-reconfirm-offline`, `failed` y `organizer-failed`, en su sitio va el de tipo `error`: nunca hay dos |
| La etiqueta | `StatusLabel`: una de las cuatro palabras del trato |
| Lo que toca | Una frase en `strong` y, debajo, un párrafo `body` con el trato en sus términos |
| Las horas | Dos `Datum` de tipo `plain`, cuando ya hay horarios. Quien alquila, hasta que reconfirma; después van en «Para el día». Quien organiza las ve también reconfirmado |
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
| «Cerrado» | `none`, calma, con el visto | Todavía no hay horarios |
| «Sin reconfirmar» | `pending`, con el reloj | Hay horarios y quien alquila no ha reconfirmado |
| «Reconfirmado» | `solved`, con el disco con el visto en el color de calma | Quien alquila ha reconfirmado |
| «Cancelado» | `urgent`, con el aspa | Cancelado, también para quien alquila |

## Estados de la pantalla

Cada estado lo ve una de las dos partes, salvo `loading`, que lo ven las dos, y `offline`, que lo ven las dos sobre el estado en que esté el trato. La columna «Quién» lo dice. El identificador de quien organiza lleva el prefijo `organizer-`; el de quien alquila no lleva ninguno, salvo `supplier-done`.

| Identificador | Quién | Estado | Cuándo | Cómo se ve |
|---|---|---|---|---|
| `closed` | Alquila | Cerrado | Se cerró el trato y no hay horarios | Etiqueta «Cerrado». La frase dice que quien organiza fijará las horas unos días antes y que llegará un correo para reconfirmarlas. Sin barra: no hay nada que hacer. «Cancelar el trato» |
| `to-reconfirm` | Alquila | Sin reconfirmar | Hay horarios | Etiqueta «Sin reconfirmar». La frase dice hasta cuándo reconfirmar y que, si no, el trato se cancela. Las horas. «Reconfirmar» en la barra |
| `to-reconfirm-waiting` | Alquila | Reconfirmando | Tras pulsar «Reconfirmar» | El botón de la barra espera y dice «Reconfirmando…». Es un toque, sin pantalla de confirmar |
| `to-reconfirm-failed` | Alquila | No se ha podido reconfirmar | Falla la reconfirmación | El aviso de error arriba. El trato sigue «Sin reconfirmar» y se puede reintentar |
| `to-reconfirm-again` | Alquila | Sin reconfirmar, tras un cambio de hora | Quien organiza cambia una hora después de reconfirmar (pregunta 186) | Como `to-reconfirm`, con la hora nueva y sin plazo. La frase dice quién la cambió, de qué pieza, y que se reconfirma la nueva o se cancela el trato. No se cancela por silencio |
| `to-reconfirm-offline` | Alquila | Sin conexión al reconfirmar | Pulsa «Reconfirmar» sin conexión (pregunta 258) | El aviso de error arriba lo dice al momento y recibe el foco. «Reconfirmar» sigue activo. No se envía después por su cuenta. El trato sigue «Sin reconfirmar» |
| `reconfirmed` | Alquila | Reconfirmado | Reconfirmó | Etiqueta «Reconfirmado», el modo del día: «Para el día» con las horas, la dirección y a quién llamar. Sin barra. «Cancelar el trato» |
| `reconfirmed-open` | Alquila | Reconfirmado, con el desplegable abierto | Abrió «Todo lo acordado» | «Todo lo acordado», abierto, con lo acordado en cuatro bloques: la pieza, entrega y recogida, el dinero y las dos partes. «Para el día» se omite en esta muestra |
| `not-reconfirmed` | Alquila | Cancelado por no reconfirmar | Pasó el plazo sin reconfirmar | Etiqueta «Cancelado». La frase dice que no reconfirmó y que ya no hace falta llevar la pieza. No nombra el plan B (pregunta 188). Sin acciones |
| `cancelled` | Alquila | Cancelado por quien organiza | Quien organiza canceló | Etiqueta «Cancelado». Dice quién canceló y cuándo, y que ya no hace falta llevar la pieza. Sin acciones |
| `supplier-done` | Alquila | Cancelado por quien alquila | Acaba de cancelar, en `contract-photo/deal-cancel/deal-cancel.md` | Como `cancelled`: dice que cancelaste tú, cuándo y que la otra parte ya lo sabe |
| `failed` | Alquila | No se ha podido cargar | La página no llega | El aviso de error y «Volver a intentarlo». Sin etiqueta, sin el trato y sin barra de abajo. Como la hoja y el «se busca» |
| `organizer-closed` | Organiza | Cerrado | Se cerró el trato y no hay horarios | Etiqueta «Cerrado». La frase pide fijar los horarios. Quién alquila, con su teléfono. «Fijar los horarios», principal, en la barra |
| `organizer-to-reconfirm` | Organiza | Sin reconfirmar | Fijó los horarios | Las horas, y que quien alquila puede reconfirmar hasta el día del plazo y que, si no, entra el plan B. La barra lleva «Cambiar los horarios», secundario: no hay acción principal, espera. Lleva al estado `change-to-reconfirm` de `contract-photo/deal-times/deal-times.md` |
| `organizer-to-reconfirm-again` | Organiza | Sin reconfirmar, tras un cambio de hora | Cambió una hora después de reconfirmar (pregunta 186) | La frase dice que quien alquila todavía no ha reconfirmado la nueva y que, si no contesta, le pegue un toque por si acaso. Sin plazo |
| `organizer-reconfirmed` | Organiza | Reconfirmado | Quien alquila reconfirmó | Etiqueta «Reconfirmado». Dice quién reconfirmó y cuándo. Todavía puede cambiar una hora |
| `organizer-not-reconfirmed` | Organiza | Cancelado por no reconfirmar | Pasó el plazo sin reconfirmar | Etiqueta «Cancelado». Entra el plan B, con qué se toca, y se avisa a las bandas. «Publicar otro «se busca»» en la barra |
| `organizer-cancelled` | Organiza | Cancelado por quien alquila | Quien alquila canceló | Como `organizer-not-reconfirmed`, con la frase de quién canceló y cuándo |
| `organizer-done` | Organiza | Cancelado por quien organiza | Acaba de cancelar | Como `organizer-cancelled`: dice que cancelaste tú, cuándo y que la otra parte ya lo sabe |
| `organizer-failed` | Organiza | No se ha podido cargar | La página no llega | Como `failed`, con la vuelta a la sala |
| `loading` | Las dos | Mientras carga | La página todavía no ha llegado | El título «El trato» y un párrafo `body` que dice que se está abriendo. Sin etiqueta, sin el trato, sin vuelta y sin barra de abajo |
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
| `to-reconfirm-offline-tablet` | Alquila | Sin conexión al reconfirmar | | El de móvil, en tablet |
| `to-reconfirm-offline-desktop` | Alquila | Sin conexión al reconfirmar | | El de móvil, en escritorio. «Reconfirmar» va junto a la frase que lo pide, y «Cancelar el trato», al final (preguntas 167 y 262) |
| `loading-tablet` | Las dos | Mientras carga | | El de móvil, en tablet |
| `loading-desktop` | Las dos | Mientras carga | | El de móvil, en escritorio. |
| `organizer-cancelled-tablet` | Organiza | Cancelado por quien alquila | | El de móvil, en tablet |
| `organizer-cancelled-desktop` | Organiza | Cancelado por quien alquila | | El de móvil, en escritorio. Solo «Publicar otro «se busca»», al final de la columna |
| `organizer-done-tablet` | Organiza | Cancelado por quien organiza | | El de móvil, en tablet |
| `organizer-done-desktop` | Organiza | Cancelado por quien organiza | | El de móvil, en escritorio. Solo «Publicar otro «se busca»», al final de la columna |
| `organizer-not-reconfirmed-tablet` | Organiza | Cancelado por no reconfirmar | | El de móvil, en tablet |
| `organizer-not-reconfirmed-desktop` | Organiza | Cancelado por no reconfirmar | | El de móvil, en escritorio. Solo «Publicar otro «se busca»», al final de la columna |
| `to-reconfirm-again-tablet` | Alquila | Sin reconfirmar, tras un cambio de hora | | El de móvil, en tablet |
| `to-reconfirm-again-desktop` | Alquila | Sin reconfirmar, tras un cambio de hora | | El de móvil, en escritorio. «Reconfirmar» va junto a la frase que lo pide, y «Cancelar el trato», al final (preguntas 167 y 262) |
| `organizer-to-reconfirm-again-tablet` | Organiza | Sin reconfirmar, tras un cambio de hora | | El de móvil, en tablet |
| `organizer-to-reconfirm-again-desktop` | Organiza | Sin reconfirmar, tras un cambio de hora | | El de móvil, en escritorio. Las acciones van juntas al final de la columna |

- **Los tres «Cancelado» de cada parte son el mismo estado con tres causas:** el otro canceló, no se reconfirmó, o cancelaste tú. El dibujo cambia solo la frase. Se registran los tres, porque cada uno dice una cosa distinta. En el de quien organiza, la frase dice quién falla, qué pieza, dónde, qué día y quién pone la pieza (pregunta 257).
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
- **Una excepción en escritorio, la de la pregunta 167:** en `to-reconfirm`, «Reconfirmar» va justo bajo la frase que lo pide, y «Cancelar el trato» queda al final. Vale igual en `to-reconfirm-again` y en `to-reconfirm-offline`: David la amplió el 24 de diciembre (pregunta 262). David dijo que es una heurística, no una regla: se hace porque mejora la experiencia y sale barata.
- **En móvil y en tablet no lleva la cabecera con la marca:** es una pantalla con tarea en curso. En escritorio sí. Ver `contract-photo/page-header/page-header.md`.
- **Los anchos de tablet y escritorio están dibujados en catorce estados:** `to-reconfirm`, `to-reconfirm-offline`, `to-reconfirm-again`, `reconfirmed`, `organizer-closed`, `organizer-to-reconfirm`, `organizer-to-reconfirm-again`, `organizer-cancelled`, `organizer-done`, `organizer-not-reconfirmed`, `loading`, `failed`, `organizer-failed` y `offline`. Los demás se construyen igual.

## Con teclado y con lector de pantalla

- **El orden del foco es el de lectura,** de arriba abajo.
- **El título es el `h1` de la página,** y cada título de sección, un `h2`.
- **Al llegar a la pantalla, el foco va al título.**
- **El aviso de `to-reconfirm-failed` y el de `to-reconfirm-offline` reciben el foco,** como el de los fallos de `contract-photo/wanted/wanted.md`.
- **Un lector de pantalla anuncia el paso a «Sin conexión» y la vuelta,** no cada cambio de hora. Ver «Leer sin cobertura», en `contract-photo/README.md`.
- **El estado se dice con la palabra de la etiqueta,** no solo con su forma o su color.
- **El desplegable se abre y se cierra con teclado,** como dice `contract-photo/disclosure/disclosure.md`. Se lee igual sin conexión.
- **Llamar y abrir el mapa son enlaces** del dato con su rótulo: `contract-photo/datum/datum.md`.

## Textos

| Qué | Texto |
|---|---|
| Título | El nombre de la pieza. Mientras carga y si no carga, «El trato» |
| Vuelta, quien organiza | El nombre de la sala |
| Palabras de la etiqueta | «Cerrado», «Sin reconfirmar», «Reconfirmado», «Cancelado» |
| Cerrado, alquila | «Ana fijará las horas unos días antes, y te llegará un correo para reconfirmarlas.» |
| Cerrado, organiza | «Fija los horarios para que Juan pueda reconfirmar.» |
| Sin reconfirmar, alquila | «Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se cancela.» |
| Sin reconfirmar, organiza | «Juan puede reconfirmar hasta el jueves 17 de diciembre. Si no, el trato se cancela y entra el plan B.» |
| Tras un cambio de una hora, alquila | «Ana ha cambiado la hora de recogida de tu pantalla de bajo. Reconfirma la nueva, o cancela el trato si no puedes a esa hora.» y, con la de entrega, «Ana ha cambiado la hora de entrega de tu pantalla de bajo. Reconfirma la nueva, o cancela el trato si no puedes a esa hora.» |
| Tras un cambio de las dos, alquila | «Ana ha cambiado las horas de entrega y de recogida de tu pantalla de bajo. Reconfirma las nuevas, o cancela el trato si no puedes a esas horas.» |
| Tras un cambio de una hora, organiza | «Has cambiado la hora a la que Juan recoge su pantalla de bajo, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.» y, con la de entrega, «Has cambiado la hora a la que Juan entrega su pantalla de bajo, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.» |
| Tras un cambio de las dos, organiza | «Has cambiado las horas a las que Juan entrega y recoge su pantalla de bajo, y todavía no ha reconfirmado las nuevas. Si no contesta, pégale un toque por si acaso.» |
| Reconfirmado, organiza | «Juan reconfirmó el miércoles 16 de diciembre.» |
| El trato, alquila | «Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.» |
| El trato, organiza | «Juan trae su pantalla de bajo el sábado 19 de diciembre. Le pagas 40 € en mano.» |
| Rótulos de las horas | «Entregas a las» y «Recoges a las» para quien alquila; «Entrega a las» y «Recoge a las» para quien organiza. Con una hora de 1:00 a 1:59, «Entregas a la», «Recoges a la», «Entrega a la» y «Recoge a la» |
| El día | «Para el día», «Dirección» y «Abrir en el mapa», «Ana, que organiza» y «Llamar»; para quien organiza, «Juan, que alquila» y «Llamar» |
| El desplegable | «Todo lo acordado» y, cerrado, «La pieza, el dinero, la recogida y quién aceptó» |
| «Todo lo acordado», la pieza | «La pieza»: «Pantalla de bajo 4×10, a 8 Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.» |
| «Todo lo acordado», entrega y recogida | «Entrega y recogida»: «En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la prueba de sonido, a las 17:00, y se recoge al acabar, sobre las 0:30.» Sin horarios todavía, el texto de `contract-photo/deal-accept/deal-accept.md` |
| «Todo lo acordado», el dinero | «El dinero»: quien alquila lee «40 €, en mano al entregar. Te los paga Ana, que organiza.» y «Si algo se rompe, responde Ana.»; quien organiza, «40 €, en mano al entregar. Se los pagas tú a Juan.» y «Si algo se rompe, respondes tú.» El trato no dice qué bandas usan la pieza ni cuánto pone cada una: pregunta 276 del plan |
| «Todo lo acordado», las dos partes | «Las dos partes»: «Alquila Juan. Por el cartel, Ana, que organiza. Alguien del cartel conoce a Juan.» y «Ana lo aceptó el lunes 14 de diciembre a las 21:05, y Juan el martes 15 a las 18:20.» |
| El aval | «Alguien del cartel conoce a Juan.», en «Las dos partes». Sin aval, esa frase no va |
| Cancelado por no reconfirmar, alquila | «No reconfirmaste hasta el jueves 17 de diciembre y el trato se canceló: ya no hace falta que lleves tu pantalla de bajo.» |
| Cancelado por no reconfirmar, organiza | «Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se canceló: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.» y «La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».» |
| Cancelado por la otra parte | «Ana canceló el trato el martes 15 de diciembre: ya no hace falta que lleves tu pantalla de bajo.» y, para quien organiza, «Juan canceló el trato el martes 15 de diciembre: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.» y «La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».» |
| Cancelado por quien lo mira | «Cancelaste el trato el martes 15 de diciembre y Ana ya lo sabe: no hace falta que lleves tu pantalla de bajo.» y, para quien organiza, «Cancelaste el trato el martes 15 de diciembre y Juan ya lo sabe: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.» y «La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».» |
| El plan B, en los tres «Cancelado» de quien organiza | Una de tres formas (pregunta 257): «La primera banda pone la pieza.», «la sala pone la pieza.» o «se toca con la pantalla que hay en la sala.» |
| Acciones | «Reconfirmar», «Fijar los horarios», «Cambiar los horarios», «Cancelar el trato», «Publicar otro «se busca»», «Volver a intentarlo» |
| Mientras espera | «Reconfirmando…» |
| Mientras carga | «Abriendo el trato. La primera vez puede tardar un minuto.» |
| Aviso si no se reconfirma | «No se ha podido reconfirmar. Vuelve a intentarlo.» |
| Aviso al reconfirmar sin conexión | «Sin conexión. Todavía no has reconfirmado: vuelve a intentarlo cuando la recuperes.» |
| Aviso si no carga | «No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.» |
| Aviso de la última actualización y de sin conexión | Los de la tabla de «Leer sin cobertura», en `contract-photo/README.md` |

- **A la una se dice «a la 1:00».** Vale para toda hora de 1:00 a 1:59, en las etiquetas del trato y en los correos (pregunta 261).
- **Los nombres de personas, bandas y salas, el teléfono, la dirección, los precios y las fechas de las capturas son de muestra.**

## Requisitos propios

- Cada parte ve solo lo suyo: el plan B no se le dice a quien alquila.
- El trato lleva el nombre y el teléfono de cada parte (pregunta 180).

## Lo que no hace

- No pide motivo al cancelar, y no distingue una cancelación tardía: el trato ya guarda quién y cuándo (pregunta 191).
- No tiene excepción el día del concierto (pregunta 197).
- No dibuja los estados de espera ni de fallo de lo que no se hace en esta página: fijar y cambiar los horarios y cancelar tienen su propia pantalla.
- No está dibujado en tablet ni en escritorio «Cancelado» de quien alquila, «Cerrado» de quien alquila ni el desplegable abierto.
- La página de quien alquila no lleva vuelta atrás, y no está dibujado a dónde se va desde ella.
- No cambia de estructura en escritorio: no hay segunda columna.
- No lleva animación.
- **Ningún texto fijo pone artículo, «otra» ni un adjetivo concordado delante del nombre de la pieza:** se usa «tu», «su» o «tu «se busca» de…». Los pronombres de «la pieza» se quedan como están. Decidido en la pregunta 219 del plan. El plan B se dice como manda la pregunta 257.
- No tiene más estados que los de esta ficha. Si hace falta otro, falta en la foto y se dice en el ticket.

## Registro de nodos

Tableros de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`. Vienen de tres láminas: la 5, la 8 y la 9. Los dos de quien cancela, `supplier-done` y `organizer-done`, son de la lámina 9 y se llaman `cancel / …`; los demás se llaman `deal / …`. Los de la 5 se llaman `… / v2`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `to-reconfirm` | Móvil, 390 px | `deal / to-reconfirm / v2` | `d43af1ae-e64b-804b-8009-1c299e4b80b6` | ![](captures/to-reconfirm.light.png) | ![](captures/to-reconfirm.dark.png) |
| `to-reconfirm-waiting` | Móvil, 390 px | `deal / to-reconfirm / waiting` | `bc8d00ff-0fd3-8012-8009-1d6ba50bb4a7` | ![](captures/to-reconfirm-waiting.light.png) | ![](captures/to-reconfirm-waiting.dark.png) |
| `to-reconfirm-failed` | Móvil, 390 px | `deal / to-reconfirm / failed` | `bc8d00ff-0fd3-8012-8009-1d6c61f90f35` | ![](captures/to-reconfirm-failed.light.png) | ![](captures/to-reconfirm-failed.dark.png) |
| `not-reconfirmed` | Móvil, 390 px | `deal / not-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d6cf7c5c217` | ![](captures/not-reconfirmed.light.png) | ![](captures/not-reconfirmed.dark.png) |
| `reconfirmed` | Móvil, 390 px | `deal / reconfirmed / v2` | `d43af1ae-e64b-804b-8009-1c29b03ae55a` | ![](captures/reconfirmed.light.png) | ![](captures/reconfirmed.dark.png) |
| `reconfirmed-open` | Móvil, 390 px | `deal / reconfirmed / v2 / open` | `bc8d00ff-0fd3-8012-8009-1c30a99f7c99` | ![](captures/reconfirmed-open.light.png) | ![](captures/reconfirmed-open.dark.png) |
| `closed` | Móvil, 390 px | `deal / closed / v2` | `bc8d00ff-0fd3-8012-8009-1d4bb878d417` | ![](captures/closed.light.png) | ![](captures/closed.dark.png) |
| `cancelled` | Móvil, 390 px | `deal / cancelled / v2` | `bc8d00ff-0fd3-8012-8009-1d4bb8eb5dc1` | ![](captures/cancelled.light.png) | ![](captures/cancelled.dark.png) |
| `supplier-done` | Móvil, 390 px | `cancel / supplier-done` | `bc8d00ff-0fd3-8012-8009-1d73b90bacf5` | ![](captures/supplier-done.light.png) | ![](captures/supplier-done.dark.png) |
| `organizer-closed` | Móvil, 390 px | `deal / organizer-closed / v2` | `d43af1ae-e64b-804b-8009-1c29e672661f` | ![](captures/organizer-closed.light.png) | ![](captures/organizer-closed.dark.png) |
| `organizer-to-reconfirm` | Móvil, 390 px | `deal / organizer-to-reconfirm` | `bc8d00ff-0fd3-8012-8009-1d69630b2f88` | ![](captures/organizer-to-reconfirm.light.png) | ![](captures/organizer-to-reconfirm.dark.png) |
| `organizer-reconfirmed` | Móvil, 390 px | `deal / organizer-reconfirmed` | `bc8d00ff-0fd3-8012-8009-1d6a84a1980a` | ![](captures/organizer-reconfirmed.light.png) | ![](captures/organizer-reconfirmed.dark.png) |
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
- **En el nodo `deal / reconfirmed / v2` y en su copia abierta falta «, en Vitoria-Gasteiz,».** Se construye con la frase de «El trato, alquila», que sí la lleva.
- **El texto al 200 % no está dibujado:** se comprueba al construir.


Los de los textos del trato son de otra página, «Sesión 14 · #384 · los textos del trato», `eceb016d-9f7f-8037-8009-2437dfa9bce4`. Sustituyen a los nodos que tenían los estados que ya existían, y añaden `to-reconfirm-offline` y `loading`.

| Estado | Ancho | Nombre del tablero | Identificador del nodo | De día | De noche |
|---|---|---|---|---|---|
| `to-reconfirm-offline` | Móvil, 390 px | `deal / to-reconfirm / offline` | `8603e8a8-9aba-808f-8009-252272e235d5` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `to-reconfirm-offline-tablet` | Tablet, 768 px | `deal / to-reconfirm / offline / tablet` | `8603e8a8-9aba-808f-8009-252a52991aa8` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `to-reconfirm-offline-desktop` | Escritorio, 1280 px | `deal / to-reconfirm / offline / desktop` | `8603e8a8-9aba-808f-8009-252a52b8c4a5` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `loading` | Móvil, 390 px | `deal / loading` | `8603e8a8-9aba-808f-8009-25254303b49a` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `loading-tablet` | Tablet, 768 px | `deal / loading / tablet` | `8603e8a8-9aba-808f-8009-252543154662` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `loading-desktop` | Escritorio, 1280 px | `deal / loading / desktop` | `8603e8a8-9aba-808f-8009-2525431eaaa1` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-cancelled` | Móvil, 390 px | `deal / organizer-cancelled / v3` | `8603e8a8-9aba-808f-8009-252272e1dbe4` | ![](captures/organizer-cancelled.light.png) | ![](captures/organizer-cancelled.dark.png) |
| `organizer-cancelled-tablet` | Tablet, 768 px | `deal / organizer-cancelled / v3 / tablet` | `8603e8a8-9aba-808f-8009-252a60a4f81e` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-cancelled-desktop` | Escritorio, 1280 px | `deal / organizer-cancelled / v3 / desktop` | `8603e8a8-9aba-808f-8009-252a60c6f898` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-done` | Móvil, 390 px | `cancel / organizer-done / v2` | `8603e8a8-9aba-808f-8009-252272e23627` | ![](captures/organizer-done.light.png) | ![](captures/organizer-done.dark.png) |
| `organizer-done-tablet` | Tablet, 768 px | `cancel / organizer-done / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a60e26f7c` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-done-desktop` | Escritorio, 1280 px | `cancel / organizer-done / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a60ff3a55` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-not-reconfirmed` | Móvil, 390 px | `deal / organizer-not-reconfirmed / v2` | `8603e8a8-9aba-808f-8009-252272e1dc69` | ![](captures/organizer-not-reconfirmed.light.png) | ![](captures/organizer-not-reconfirmed.dark.png) |
| `organizer-not-reconfirmed-tablet` | Tablet, 768 px | `deal / organizer-not-reconfirmed / v2 / tablet` | `8603e8a8-9aba-808f-8009-252a63f49d31` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-not-reconfirmed-desktop` | Escritorio, 1280 px | `deal / organizer-not-reconfirmed / v2 / desktop` | `8603e8a8-9aba-808f-8009-252a6415beed` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `to-reconfirm-again` | Móvil, 390 px | `deal / to-reconfirm-again / both` | `8603e8a8-9aba-808f-8009-252272e23601` | ![](captures/to-reconfirm-again.light.png) | ![](captures/to-reconfirm-again.dark.png) |
| `to-reconfirm-again-tablet` | Tablet, 768 px | `deal / to-reconfirm-again / both / tablet` | `8603e8a8-9aba-808f-8009-252a83d7af92` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `to-reconfirm-again-desktop` | Escritorio, 1280 px | `deal / to-reconfirm-again / both / desktop` | `8603e8a8-9aba-808f-8009-252a83fc2046` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-to-reconfirm-again` | Móvil, 390 px | `deal / organizer-to-reconfirm-again / both` | `8603e8a8-9aba-808f-8009-252272e1dc39` | ![](captures/organizer-to-reconfirm-again.light.png) | ![](captures/organizer-to-reconfirm-again.dark.png) |
| `organizer-to-reconfirm-again-tablet` | Tablet, 768 px | `deal / organizer-to-reconfirm-again / both / tablet` | `8603e8a8-9aba-808f-8009-252a868a15c7` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |
| `organizer-to-reconfirm-again-desktop` | Escritorio, 1280 px | `deal / organizer-to-reconfirm-again / both / desktop` | `8603e8a8-9aba-808f-8009-252a86ab57f4` | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) | Sin captura: se sacan al implementar la vista (pregunta 208 del plan) |

- **Las capturas de móvil de `organizer-cancelled`, `organizer-done`, `organizer-not-reconfirmed`, `to-reconfirm-again` y `organizer-to-reconfirm-again` son anteriores a este cambio.** Mandan el nodo y los textos de esta ficha.
- **`to-reconfirm-again` y `organizer-to-reconfirm-again` dibujan el cambio de las dos horas,** con la recogida a la 1:00. El de una sola hora es el mismo diseño con su frase.
- **Los nodos y las capturas de `failed` y `organizer-failed` todavía dicen «Pantalla de bajo» en el título.** Manda «El trato»: la página no sabe el nombre de la pieza si no ha cargado.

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
