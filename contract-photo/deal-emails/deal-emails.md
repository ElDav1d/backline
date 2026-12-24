# Los correos del trato

Identificador: `deal-emails`. No es un componente ni una pantalla: son once correos de texto, con trece textos porque «Trato cerrado» y «Trato cancelado» llevan uno para cada parte.

## Para qué sirve

Dicen a cada parte lo que ha pasado en el trato cuando no está mirando el producto, y le dan la vía para seguir: un enlace. Los de «Trato cerrado» son además la copia de lo acordado fuera del producto. Entran como aviso porque salen de un hecho que alguien acaba de hacer (`docs/discovery/05-plan.md`, «Identidad y avisos», «Qué avisos entran»; preguntas 37 y 38). Los diez primeros son de las preguntas 37, 38, 152 y 181. El 11 sale de una fecha y no de un hecho: lo decidió David el 21 de diciembre de 2026, en el #311.

## No hay capturas

Decidido por David el 19 de diciembre, en la pregunta 199: **los correos entran en la foto como texto.** No hay diseño de interfaz: los pinta el programa de correo de cada uno, sin imágenes, sin botones y sin tema. **El contrato es el texto de esta ficha.** Por eso esta carpeta no tiene `captures/`, y esta ficha no tiene tabla de capturas ni estados con tema.

## Cómo son todos

- **De texto,** sin imágenes y sin botones, como el correo del código para entrar. Es la pregunta 37 y la nota 1 de la lámina 6.
- **Sin saludo ni firma.** De quien responde no se sabe el nombre hasta que acepta.
- **El enlace va entre corchetes en el dibujo** y en el correo sale entero, en su propia línea, tras dos puntos.
- **De:** `bookliner`, el nombre provisional del producto. **Para:** el correo de la parte a la que va.
- **A la una se dice «a la 1:00».** Vale para toda hora de 1:00 a 1:59 (pregunta 261).
- **El asunto** dice el trato y su etapa. Decidido en la pregunta 187: `bookliner - `, el nombre de la otra parte, dos puntos, la etapa y, tras « · », la pieza, la sala y el día. La etapa va delante para que se lea en el móvil, donde el asunto se corta.
  - **A quien alquila y a quien respondió,** el nombre es el de la persona de contacto de la hoja.
  - **A quien organiza,** el de quien alquila, desde que acepta. Antes no se sabe y el asunto va sin nombre: `bookliner - Respuesta nueva · …`. Son «Respuesta nueva», «No puede llevarla» y «Sin trato, entra el plan B».
- **Lo que lee quien alquila no nombra el plan B.** Dice la fecha límite y que, si no reconfirma, el trato se cancela. Decidido en la pregunta 188. Quien organiza sí lo lee.
- **Los nombres, la sala, la pieza, las fechas, los precios y los teléfonos son de muestra.** Los textos de abajo son el contrato en la forma y en las palabras; los datos se sustituyen por los del trato.
- **El texto de cada correo está en el nodo, en este orden:** las tres líneas de cabecera, `De`, `Para` y `Asunto`, y debajo el cuerpo, un párrafo por bloque. En el nodo, el asunto va en `strong` y lo demás en `body`.

## Los once correos

| Nº | Correo | Para quién | Cuándo se envía | Nodo |
|---|---|---|---|---|
| 1 | Respuesta nueva | Quien organiza | Alguien responde a su «se busca» | `bc8d00ff-0fd3-8012-8009-1c93952ceeac` |
| 2 | Te han elegido | Quien respondió | Quien organiza elige su respuesta. Abrir el enlace es también identificarse | `bc8d00ff-0fd3-8012-8009-1c96b7ea1d35` |
| 3 | No puede llevarla | Quien organiza | Quien eligió dice que no puede, antes de aceptar el trato (pregunta 181) | `bc8d00ff-0fd3-8012-8009-1c95b8162b0e` |
| 4 | Elección retirada | Quien respondió | Quien organiza retira su elección antes de que la acepte (pregunta 181) | `bc8d00ff-0fd3-8012-8009-1c970ad93e34` |
| 5 | Trato cerrado | Las dos partes, un texto para cada una | Quien alquila acepta el trato. Lleva el resumen de lo acordado | Quien organiza: `bc8d00ff-0fd3-8012-8009-1c960d109958`. Quien alquila: `bc8d00ff-0fd3-8012-8009-1c98081e4776` |
| 6 | Toca reconfirmar | Quien alquila | Quien organiza fija las horas definitivas, o las cambia antes de que quien alquila reconfirme (pregunta 204). Tras un cambio solo cambia la primera frase | `bc8d00ff-0fd3-8012-8009-1c9860e8fe6e`. Tras un cambio: `2bc230ce-e62d-805f-8009-20153a254219` |
| 7 | Cambio de horario | Quien alquila | Quien organiza cambia la hora de entrega, la de recogida o las dos después de la reconfirmación. El trato vuelve a «Sin reconfirmar» y hay que reconfirmar lo nuevo (pregunta 186). También el día del concierto: no hay excepción (pregunta 197) | Cambia la entrega: `bc8d00ff-0fd3-8012-8009-1c98b5ae8ea0`. Cambia la recogida: `8603e8a8-9aba-808f-8009-252272e1dc04`. Cambian las dos: `8603e8a8-9aba-808f-8009-252603b7308a` |
| 8 | Trato cancelado | La otra parte, un texto para cada una | Una de las dos cancela el trato ya cerrado (pregunta 38) | Quien organiza, porque cancela quien alquila: `bc8d00ff-0fd3-8012-8009-1c96645c6193`. Quien alquila, porque cancela quien organiza: `bc8d00ff-0fd3-8012-8009-1c9909b06bc6` |
| 9 | Trato con otra persona | Quien respondió y no fue elegido | Se cierra el trato con otra respuesta (pregunta 152) | `bc8d00ff-0fd3-8012-8009-1c975d9bd880` |
| 10 | Ya no se busca | Quien respondió | Quien organiza cierra el «se busca» sin elegir (pregunta 152) | `bc8d00ff-0fd3-8012-8009-1c97af8cf2bc` |
| 11 | Sin trato, entra el plan B | Quien organiza | Vence la fecha límite de su «se busca» sin trato, haya respuestas o no. Una sola vez por «se busca». Lo envía una pasada diaria, aunque nadie abra la hoja (#311) | `a8eafb66-84d8-80e0-8009-21ab85d82562` |

- **El que dice «horario» en el plan es el 7,** pero el correo no usa la palabra: su etapa es «Nueva hora, reconfírmala» o «Nuevas horas, reconfírmalas», y su cuerpo habla de «la hora de entrega», «la hora de recogida» o «las horas de entrega y de recogida».
- **Los dos de «Trato cancelado» no son el mismo texto:** a quien organiza le dice que entra el plan B y que avise a las bandas del cartel; a quien alquila, que no tiene que hacer nada.
- **El 11 es el único que sale de una fecha.** Lo decidió David el 21 de diciembre de 2026, en el #311. Sirve igual si nadie respondió que si respondieron y no hubo trato. Sigue sin haber correo de recordatorio (pregunta 37).

## Los textos

El asunto y el cuerpo, palabra por palabra. Las líneas con saltos son líneas del correo.

**Ningún texto fijo pone artículo, «otra» ni un adjetivo concordado delante del nombre de la pieza:** se usa «tu», «su» o «tu «se busca» de…». Los pronombres de «la pieza» se quedan como están. Decidido en la pregunta 219 del plan.

**El plan B se dice de una de tres formas** (pregunta 257): «La primera banda pone la pieza.», «la sala pone la pieza.» o «se toca con…» y con qué. Los textos de abajo enseñan la última.

### 1 · Respuesta nueva

A quien organiza. Nodo `bc8d00ff-0fd3-8012-8009-1c93952ceeac`.

```
De: bookliner
Para: el correo de quien organiza
Asunto: bookliner - Respuesta nueva · pantalla de bajo, La sala, sábado 19

Alguien ha respondido a tu «se busca» de pantalla de bajo para el sábado 19 de diciembre en La sala, Vitoria-Gasteiz. Pide 40 €, y le conoce alguien del cartel.

Mírala, y elígela si te vale:
[enlace a la respuesta]

Puedes esperar a que lleguen más: se puede responder hasta el martes 15 de diciembre.
```

### 2 · Te han elegido

A quien respondió. Nodo `bc8d00ff-0fd3-8012-8009-1c96b7ea1d35`.

```
De: bookliner
Para: el correo que dejó al responder
Asunto: bookliner - Ana: Te han elegido · pantalla de bajo, La sala, sábado 19

Ana, que organiza el concierto del sábado 19 de diciembre en La sala, Vitoria-Gasteiz, ha elegido tu pantalla de bajo 4×10. Cobras 40 € en mano.

Para cerrar el trato, ábrelo y acéptalo hasta el martes 15 de diciembre:
[enlace al trato]

Con el enlace entras sin contraseña: no lo reenvíes. Si ya no puedes llevarla, dilo desde el mismo enlace.
```

La lámina 6 apunta que el enlace de este correo tiene que valer hasta la fecha límite, no diez minutos como el del código. No es de diseño: va al ticket que lo construya.

### 3 · No puede llevarla

A quien organiza. Nodo `bc8d00ff-0fd3-8012-8009-1c95b8162b0e`.

```
De: bookliner
Para: el correo de quien organiza
Asunto: bookliner - No puede llevarla · pantalla de bajo, La sala, sábado 19

La persona que elegiste para tu «se busca» de pantalla de bajo no puede llevar su pieza al concierto del sábado 19 de diciembre en La sala.

Puedes elegir otra respuesta hasta el martes 15 de diciembre:
[enlace a tu «se busca»]

Si no eliges ninguna, entra el plan B: se toca con la pantalla que hay en la sala.
```

### 4 · Elección retirada

A quien respondió. Nodo `bc8d00ff-0fd3-8012-8009-1c970ad93e34`.

```
De: bookliner
Para: el correo que dejó al responder
Asunto: bookliner - Ana: Elección retirada · pantalla de bajo, La sala, sábado 19

Ana, que organiza el concierto del sábado 19 de diciembre en La sala, ha retirado su elección: ya no hace falta tu pantalla de bajo.

El enlace que te llegó ya no vale. No tienes que hacer nada.
```

### 5 · Trato cerrado, a quien organiza

Nodo `bc8d00ff-0fd3-8012-8009-1c960d109958`.

```
De: bookliner
Para: el correo de quien organiza
Asunto: bookliner - Juan: Trato cerrado · pantalla de bajo, La sala, sábado 19

Juan ha aceptado el trato: lleva su pantalla de bajo a La sala. Queda registrado, con la fecha de hoy, lunes 14 de diciembre.

Lo acordado:
La pieza: pantalla de bajo 4×10, a 8 Ω. Con ruedas.
Dónde: La sala, Calle Mayor, 12, Vitoria-Gasteiz.
Entrega y recogida: antes de la prueba de sonido y al acabar. Las horas las fijas tú unos días antes, y Juan las reconfirma.
El dinero: 40 €, en mano al entregar. Lo pagan La primera banda y La segunda banda, 20 € cada una.
Si algo se rompe, lo paga quien lo rompe.
A quién llamar: Juan, 600 000 000.

El trato, siempre al día:
[enlace al trato]

Guarda este correo: es tu copia de lo acordado.
```

### 5 · Trato cerrado, a quien alquila

Nodo `bc8d00ff-0fd3-8012-8009-1c98081e4776`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Trato cerrado · pantalla de bajo, La sala, sábado 19

Has aceptado el trato. Queda registrado a tu nombre, con tu correo y la fecha de hoy, lunes 14 de diciembre.

Lo acordado:
La pieza: pantalla de bajo 4×10, a 8 Ω. Con ruedas.
Dónde: La sala, Calle Mayor, 12, Vitoria-Gasteiz.
Entrega y recogida: antes de la prueba de sonido y al acabar. Las horas se fijan unos días antes, y te pediremos que las reconfirmes.
El dinero: 40 €, en mano al entregar. Lo pagan La primera banda y La segunda banda, 20 € cada una.
Si algo se rompe, lo paga quien lo rompe.
A quién llamar: Ana, 611 111 111.

El trato, siempre al día:
[enlace al trato]

Guarda este correo: es tu copia de lo acordado.
```

### 6 · Toca reconfirmar

A quien alquila. Nodo `bc8d00ff-0fd3-8012-8009-1c9860e8fe6e`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Reconfirma hasta el jueves 17 · pantalla de bajo, La sala, sábado 19

Ana ha fijado las horas del sábado 19 de diciembre en La sala:
Entrega: a las 17:00, antes de la prueba de sonido.
Recogida: a las 0:30, al acabar.

Si te van bien, reconfírmalo hasta el jueves 17 de diciembre:
[enlace al trato]

Si no te van bien, llama a Ana: 611 111 111. Si no lo reconfirmas a tiempo, el trato se cancela.
```

Tras un cambio de los horarios antes de reconfirmar, le llega otra vez, con las horas y el plazo nuevos. Solo cambia la primera frase. Nodo `2bc230ce-e62d-805f-8009-20153a254219`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Reconfirma hasta el viernes 18 · pantalla de bajo, La sala, sábado 19

Ana ha cambiado las horas del sábado 19 de diciembre en La sala:
Entrega: a las 16:30, antes de la prueba de sonido.
Recogida: a las 0:30, al acabar.

Si te van bien, reconfírmalo hasta el viernes 18 de diciembre:
[enlace al trato]

Si no te van bien, llama a Ana: 611 111 111. Si no lo reconfirmas a tiempo, el trato se cancela.
```

- **No dice qué hora cambió ni cuál había antes,** a diferencia del 7: es el mismo correo 6 con las horas y el plazo nuevos.

### 7 · Cambio de horario

A quien alquila. Tiene tres casos: cambia la entrega, la recogida o las dos.

Cambia la entrega. Nodo `bc8d00ff-0fd3-8012-8009-1c98b5ae8ea0`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Nueva hora, reconfírmala · pantalla de bajo, La sala, sábado 19

Ana ha cambiado la hora de entrega de tu pantalla de bajo en La sala, el sábado 19 de diciembre:
Entrega: a las 16:30. Antes era a las 17:00.
Recogida: a las 0:30, como estaba.

Reconfirma la nueva hora en el trato:
[enlace al trato]

Si ya no te va bien, di desde el mismo enlace que no puedes: el trato se cancela y Ana lo sabrá al momento.
```

Cambia la recogida. El asunto no cambia. Nodo `8603e8a8-9aba-808f-8009-252272e1dc04`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Nueva hora, reconfírmala · pantalla de bajo, La sala, sábado 19

Ana ha cambiado la hora de recogida de tu pantalla de bajo en La sala, el sábado 19 de diciembre:
Entrega: a las 17:00, como estaba.
Recogida: a la 1:00. Antes era a las 0:30.

Reconfirma la nueva hora en el trato:
[enlace al trato]

Si ya no te va bien, di desde el mismo enlace que no puedes: el trato se cancela y Ana lo sabrá al momento.
```

Cambian las dos. Nodo `8603e8a8-9aba-808f-8009-252603b7308a`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Nuevas horas, reconfírmalas · pantalla de bajo, La sala, sábado 19

Ana ha cambiado las horas de entrega y de recogida de tu pantalla de bajo en La sala, el sábado 19 de diciembre:
Entrega: a las 16:30. Antes era a las 17:00.
Recogida: a la 1:00. Antes era a las 0:30.

Reconfirma las nuevas horas en el trato:
[enlace al trato]

Si ya no te va bien, di desde el mismo enlace que no puedes: el trato se cancela y Ana lo sabrá al momento.
```

- **No nombra ninguna fecha límite,** y por eso vale también el día del concierto (pregunta 197): no hay otro texto para ese día.

### 8 · Trato cancelado, a quien organiza

Cancela quien alquila. Nodo `bc8d00ff-0fd3-8012-8009-1c96645c6193`.

```
De: bookliner
Para: el correo de quien organiza
Asunto: bookliner - Juan: Trato cancelado · pantalla de bajo, La sala, sábado 19

Juan ha cancelado el trato: no puede llevar su pantalla de bajo a La sala el sábado 19 de diciembre.

Entra el plan B: se toca con la pantalla que hay en la sala. La hoja y las listas de carga ya lo dicen; avisa a las bandas del cartel.

Si te da tiempo, puedes publicar otro «se busca» desde la hoja:
[enlace a la hoja]
```

### 8 · Trato cancelado, a quien alquila

Cancela quien organiza. Nodo `bc8d00ff-0fd3-8012-8009-1c9909b06bc6`.

```
De: bookliner
Para: el correo de quien alquila
Asunto: bookliner - Ana: Trato cancelado · pantalla de bajo, La sala, sábado 19

Ana ha cancelado el trato: ya no hace falta que lleves tu pantalla de bajo a La sala el sábado 19 de diciembre.

No tienes que hacer nada. Si tienes dudas, llama a Ana: 611 111 111.

El trato, ya cancelado:
[enlace al trato]
```

### 9 · Trato con otra persona

A quien respondió y no fue elegido. Nodo `bc8d00ff-0fd3-8012-8009-1c975d9bd880`.

```
De: bookliner
Para: el correo que dejó al responder
Asunto: bookliner - Ana: Trato con otra persona · pantalla de bajo, La sala, sábado 19

Gracias por responder al «se busca» de pantalla de bajo para el sábado 19 de diciembre en La sala, Vitoria-Gasteiz.

Quien organiza ha cerrado el trato con otra persona. No tienes que hacer nada.
```

### 10 · Ya no se busca

A quien respondió. Nodo `bc8d00ff-0fd3-8012-8009-1c97af8cf2bc`.

```
De: bookliner
Para: el correo que dejó al responder
Asunto: bookliner - Ana: Ya no se busca · pantalla de bajo, La sala, sábado 19

Gracias por responder al «se busca» de pantalla de bajo para el sábado 19 de diciembre en La sala, Vitoria-Gasteiz.

Quien organiza ha cerrado el «se busca» sin elegir ninguna respuesta: ya no necesita la pieza. No tienes que hacer nada.
```

### 11 · Sin trato, entra el plan B

A quien organiza. Nodo `a8eafb66-84d8-80e0-8009-21ab85d82562`.

```
De: bookliner
Para: el correo de quien organiza
Asunto: bookliner - Sin trato, entra el plan B · pantalla de bajo, La sala, sábado 19

Tu «se busca» de pantalla de bajo para el sábado 19 de diciembre en La sala, Vitoria-Gasteiz, ha llegado a su fecha límite sin trato. Ya no admite respuestas.

Entra el plan B: se toca con la pantalla que hay en la sala. La hoja y las listas de carga ya lo dicen; avisa a las bandas del cartel.

La hoja del concierto:
[enlace a la hoja]
```

## Lo que no hace

- No lleva imágenes, botones, tema ni saludo ni firma.
- No hay correo de recordatorio. Es una decisión abierta, con su fecha tope, en el #137.
- No hay correo de resultado: no está dibujado.
- No dice cómo se ven en un programa de correo concreto: no está dibujado.

## Registro de nodos

Doce tarjetas, todas del tablero `correo`, en la lámina «6 · Los correos del trato» (`bc8d00ff-0fd3-8012-8009-1c936ee41e06`) de la página «Sesión 6 · #57 · el trato», `1a083b3a-2ed7-8051-8009-1aecb5d4d4ed`, del archivo de Penpot que dice `contract-photo/README.md`. Las tarjetas se llaman todas igual, `correo`: lo que distingue a cada una es su identificador. Cada tarjeta lleva dos tableros, `bloque` (la cabecera) y `cuerpo`. Son de 576 px de ancho. La lámina las ordena en columnas, una por persona, de arriba abajo en el orden en que le llegan.

| Nº | Correo | Identificador del nodo |
|---|---|---|
| 1 | Respuesta nueva | `bc8d00ff-0fd3-8012-8009-1c93952ceeac` |
| 2 | Te han elegido | `bc8d00ff-0fd3-8012-8009-1c96b7ea1d35` |
| 3 | No puede llevarla | `bc8d00ff-0fd3-8012-8009-1c95b8162b0e` |
| 4 | Elección retirada | `bc8d00ff-0fd3-8012-8009-1c970ad93e34` |
| 5 | Trato cerrado, a quien organiza | `bc8d00ff-0fd3-8012-8009-1c960d109958` |
| 5 | Trato cerrado, a quien alquila | `bc8d00ff-0fd3-8012-8009-1c98081e4776` |
| 6 | Toca reconfirmar | `bc8d00ff-0fd3-8012-8009-1c9860e8fe6e` |
| 7 | Cambio de horario, cambia la entrega | `bc8d00ff-0fd3-8012-8009-1c98b5ae8ea0` |
| 8 | Trato cancelado, a quien organiza | `bc8d00ff-0fd3-8012-8009-1c96645c6193` |
| 8 | Trato cancelado, a quien alquila | `bc8d00ff-0fd3-8012-8009-1c9909b06bc6` |
| 9 | Trato con otra persona | `bc8d00ff-0fd3-8012-8009-1c975d9bd880` |
| 10 | Ya no se busca | `bc8d00ff-0fd3-8012-8009-1c97af8cf2bc` |

Los textos de los cuerpos de los correos 1 y 3 cambiaron por la pregunta 219, pero no sus identificadores ni sus asuntos. Los de los correos 3, 8 y 11 cambiaron después por la pregunta 257: sus tarjetas todavía dicen «tocar con…», y manda el texto de esta ficha.

La tarjeta del correo 6 tras un cambio es de otra página, «Sesión 8 · #271 · cambiar los horarios antes de reconfirmar», `15972f73-5460-8090-8009-201145709d76`, lámina «1 · Cambiar los horarios antes de reconfirmar». Es una copia de la del 6, con los textos cambiados.

| Nº | Correo | Identificador del nodo |
|---|---|---|
| 6 | Toca reconfirmar, tras un cambio | `2bc230ce-e62d-805f-8009-20153a254219` |

La tarjeta del correo 11 es de otra página, «Sesión 11 · #311 · el correo cuando vence un «se busca»», `a8eafb66-84d8-80e0-8009-21aa4afad8d6`. Es una copia de la del 10, con los textos cambiados y un párrafo más, el del enlace. Junto a ella está el «Léeme» de la página.

| Nº | Correo | Identificador del nodo |
|---|---|---|
| 11 | Sin trato, entra el plan B | `a8eafb66-84d8-80e0-8009-21ab85d82562` |

Las tarjetas del correo 7 con los otros dos cambios son de otra página, «Sesión 14 · #384 · los textos del trato», `eceb016d-9f7f-8037-8009-2437dfa9bce4`.

| Nº | Correo | Nombre del tablero | Identificador del nodo |
|---|---|---|---|
| 7 | Cambio de horario, cambia la recogida | `correo 7 / cambia la recogida` | `8603e8a8-9aba-808f-8009-252272e1dc04` |
| 7 | Cambio de horario, cambian las dos | `correo 7 / cambian las dos` | `8603e8a8-9aba-808f-8009-252603b7308a` |
