# La solución

Qué producto es backline (nombre provisional), qué entra en el MVP del 31 de diciembre de 2026 y de qué supuestos depende. Este documento parte de `01-problema.md` y de `02-validacion.md`, que no se reescriben. No habla de stack, arquitectura ni tickets: eso es la sesión 2b.

- **Fecha:** entrevista del 6 de diciembre de 2026.
- **Método:** preguntas a David, de una en una, con Fable (un agente de IA, Claude Fable 5.2) como entrevistador y abogado del diablo. En cada pregunta Fable hizo una apuesta para que David la aceptara o la corrigiera.
- **Fuente:** una sola persona, David.
- **Estado:** cerrado el 6 de diciembre de 2026. David confirmó el entendimiento compartido «de momento»: pidió que las decisiones se tomen en el último momento responsable, y la tabla del final dice cuáles siguen abiertas. La dirección visual está en `04-direccion-visual.md`.

## Resumen

- **El producto cambió durante la entrevista.** El punto de partida era una hoja del concierto para que el cartel cerrara con tiempo quién pone cada pieza, sin depender de H13 ni de H14. David lo descartó como producto completo: en Alicante solo habría adelantado una decisión.
- **El concepto, provisional:** «Quién pone qué en el concierto, y quién de la ciudad pone lo que falta». La hoja del concierto dice qué hace falta. Lo que el cartel no cubre se busca en la ciudad, y alguien lo lleva a la sala a cambio de algo, con un trato por escrito.
- **Depende de lo que la sesión 1 marcó como más arriesgado.** Que alguien de fuera del cartel lleve su pieza a la sala, y que una banda deje la suya en casa. A favor solo hay lo que David dice que haría.
- **Es para la banda que encadena fechas.** La gira es el caso más útil y el más exigente. El MVP se prueba con una fecha suelta y deja llevar una gira a mano, hoja a hoja.
- **El alcance ha crecido y no está medido.** Si cabe en el plazo lo dirá la sesión 2b. Aquí queda fijado qué cae primero.
- **Todo está aceptado «de momento».** Cada decisión abierta lleva su último momento responsable.

## Cómo leer este documento

Las etiquetas de origen son las de `01-problema.md`: Vivido, Afirmado, Documental y Supuesto. Esta sesión añade una:

| Etiqueta | Qué significa |
|---|---|
| Declarado | Lo que David dice que haría en una situación que no ha vivido. Es una preferencia, no un hecho, y es de una sola persona |

Las hipótesis H1 a H16 son las de `01-problema.md`. Esta sesión añade de H17 a H23. El vocabulario está en `GLOSSARY.md`. No se nombran bandas, salas ni negocios.

## Qué quedó del punto de partida

La sesión partía de una propuesta hecha en otra sesión, para ponerla a prueba.

| Propuesta de partida | Qué quedó |
|---|---|
| Un MVP que no dependa de H13 ni de H14 | Descartado por David. El producto depende de las dos, reformuladas con un incentivo y unas garantías: H17 y H18 |
| Atacar el dolor 1 dentro del cartel, cerrando antes el detalle de cada pieza | Se conserva como la primera mitad del producto, la hoja del concierto, pero ya no es la promesa. En Alicante habría viajado lo mismo |
| Un perfil de equipo de cada banda que se reutiliza | Entra. Puede caer si no cabe, pero de lo último: una gira lo necesita |
| Un reparto visible, para el dolor 2 | Está en la hoja. Además, el dolor 2 se ataca alquilando la pieza fuera del cartel |
| El dolor 3, probablemente fuera | Fuera. David: un sitio seguro para la noche «genera demasiadas dependencias» |

La decisión de fondo está en `docs/adr/0002-las-piezas-se-consiguen-fuera-del-cartel.md`.

## Lo que se supo en esta sesión

### El caso de Alicante, con más detalle

Vivido, salvo lo que se indica.

- La fecha de Alicante era la vuelta de un intercambio. En la ida, la otra banda intentó tocar con el Twin Reverb de la banda de David y no consiguió sonar bien.
- Por eso en la vuelta cada banda usó lo suyo. La banda anfitriona llevó a la sala lo que necesitaba para ella, su pantalla y su combo. Nadie cargó de más.
- La decisión de llevar la pantalla de bajo se tomó la semana anterior, al conocer las especificaciones de la que les iban a dejar.
- Con la batería no hubo ningún problema esa vez.
- Fueron en un turismo, «muy apretados, rodeados de trastos hasta casi los asientos». David ve en eso dos riesgos ligados que no salieron en la sesión 1: el peligro para ellos y para los demás, y la multa por ir así. No consta que los multaran.
- Sobre la multa. Documental, comprobada: las citas se cotejaron el 7 de diciembre de 2026 con los textos consolidados del BOE, cuya última actualización es del 26 de junio de 2026. El BOE advierte de que el texto consolidado es informativo y no tiene valor jurídico.
  - **La infracción.** La Ley de Tráfico considera infracción grave «conducir vehículos con la carga mal acondicionada o con peligro de caída» (artículo 76, letra r). <https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722>
  - **El importe.** Las infracciones graves se sancionan «con multa de 200 euros» (artículo 80.1). Pagando en veinte días naturales se reduce un 50 por ciento, es decir, a 100 € (artículo 94). No resta puntos: el anexo II, que enumera las infracciones que los quitan, no la incluye.
  - **Qué es una carga mal dispuesta.** El Reglamento General de Circulación exige que la carga no pueda «arrastrar, caer total o parcialmente o desplazarse de manera peligrosa» ni «comprometer la estabilidad del vehículo» (artículo 14.1). Además obliga al conductor a cuidar «la adecuada colocación de los objetos o animales transportados para que no haya interferencia entre el conductor y cualquiera de ellos» (artículo 18.1). <https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514>
  - **Lo que no se afirma.** Que el turismo de Alicante incumpliera alguno de esos artículos. Nadie lo denunció y nadie lo ha valorado.
  - **La coincidencia.** 200 € es también la recaudación máxima de un concierto (H5).
  - **Con qué frecuencia se pone.** No se encontró ninguna cifra para turismos. La DGT solo publica estas denuncias en campañas dirigidas a furgonetas y camiones. Comprobadas el 7 de diciembre de 2026:
    - En la campaña de furgonetas del 24 al 30 de noviembre de 2025 se controlaron 120.922 furgonetas, y 267 conductores fueron denunciados «por llevar una incorrecta disposición de la carga». Son unas 2 de cada 1.000. DGT, nota de prensa del 5 de diciembre de 2025. <https://www.dgt.es/comunicacion/notas-de-prensa/20251205-casi-3-de-10-furgonetas-denunciadas-superar-limites-velocidad>
    - En la campaña sobre el estado de los vehículos del 20 al 26 de enero de 2020 se controlaron 164.602 vehículos de todo tipo, y 150 camiones y furgonetas «circulaban con un acondicionamiento de la carga incorrecto». Revista DGT, 30 de enero de 2020. <https://revista.dgt.es/es/noticias/nacional/2020/01ENERO/0130campana-condiciones-vehiculo-resultados.shtml>
  - **Qué se hace con esto.** La multa no se usa como argumento. Es un riesgo legal cierto y, hasta donde se sabe, poco frecuente: David no conoce ningún caso, ni entre músicos ni entre quienes hacen mudanzas o cargan muebles en el coche. El argumento es lo que sí vivió: viajar apretados, rodeados de trastos, en un coche que no era para eso.
- La banda anfitriona necesitó dos turismos para llevar lo suyo, en un trayecto corto. David supone que iban con el mismo tipo de riesgo, aunque menos expuestos por la distancia. Supuesto de David.

Qué implica:

- **Saberlo antes no habría cambiado lo que viajó.** Con tres semanas de ventaja solo habría cambiado la fecha de la decisión.
- **Son ya dos conciertos en los que tocar con el combo de otro no funcionó o se evitó.** Pesa contra H13.
- **La sobrecarga del vehículo es un coste más,** que se suma a los de `01-problema.md`.

### Lo que David sabe de cada tercero

David propuso extender la logística a terceros y, al repasarlos uno a uno, encontró una objeción para casi todos. Afirmado.

| Tercero | Qué dijo David |
|---|---|
| Bandas y músicos de la ciudad de destino, de fuera del cartel | Sin algo a cambio no tienen incentivo: es un favor con pocas oportunidades de que se lo devuelvan |
| La sala | Algunas tienen equipo. Una sala de su ciudad tiene una batería barata y un Twin Reverb, pero modificado para sonar más grave. Otra tiene varios tipos de pantallas. No lo resuelve: «si quieres estar 100% cómodo cargas con tus elementos específicos» |
| Empresas de alquiler | Bastante caras |
| Salas de ensayo por horas | Equipo muy malo: al problema de la especificidad se suma el de la calidad |
| Proveedores pequeños que forman parte de la escena | Son pocos. Tienen un surtido relativamente variado, precios relativamente bajos y buen trato |
| Transporte | Quien transporta debería ser quien pone la pieza. Si no, se crea una doble dependencia |
| Un sitio seguro para la noche | Genera demasiadas dependencias |

Qué implica:

- **La especificidad no depende de quién ponga la pieza.** Ni el mismo modelo basta: el Twin Reverb de esa sala está modificado.
- **H1 se matiza.** En la sesión 1 la sala «casi nunca pone backline». Ahora consta que algunas salas tienen equipo propio, aunque no resuelva el encaje.
- **Sin incentivo, H14 no se sostiene.** Lo dice la única fuente.

### Dinero

Responde a dos huecos de `01-problema.md`: si entre bandas se paga por prestar, y cuánto cuesta algo.

- **Dentro del cartel no se paga.** David lo llama ley, costumbre o acuerdo tácito: «unos bultos por otros». Vivido.
- **La única cifra de coste de toda la discovery son 30 €.** Es lo que pagó la banda de David por alquilar la batería de un espacio del circuito que tiene backline propio. Vivido, un solo caso.
- **Como referencia,** la recaudación es de 200 € como mucho (H5).

Lo que David dice que haría. Declarado.

- **Como banda que viaja,** pagaría 30 €, «o quizás incluso 50», por la base de batería de alguien de la ciudad que la lleve a la sala y la recoja al acabar. Pone una condición: «una garantía total de que no me falle esa persona».
- **Como quien alquila,** llevaría una pieza suya a la sala por 30 € y la entrada gratis «quizás sí, dependiendo de lo mal de dinero que me vaya». Probablemente pediría algo más.
- **El coste se repartiría** entre las bandas que tocan, como se hizo con la batería alquilada.
- **En Alicante habrían dejado en casa la pantalla de bajo** «seguramente», con un trato escrito y una reconfirmación, sin conocer a quien la alquila.
- **Las dos bandas quizá habrían alquilado una batería a medias,** para que la anfitriona no tuviera que llevar la suya.

## Concepto

> **Quién pone qué en el concierto, y quién de la ciudad pone lo que falta.**

La frase es provisional: la propuso Fable y David no la validó. Tiene dos mitades.

1. **La hoja del concierto.** Todo lo que habrá en el escenario esa noche, pieza a pieza y con sus especificaciones, y quién pone cada cosa. Cada banda decide pieza a pieza: «nos vale» o «traemos lo nuestro». Para David es un subproducto: el medio para saber qué falta.
2. **Conseguir lo que falta.** Lo que el cartel no cubre, o no quiere cargar, sale como un «se busca» público, sin precio. Alguien de la ciudad responde con su pieza y pone el precio, y si lo eligen cierra un trato: la lleva a la sala antes de la prueba de sonido, cobra en mano y la recoge al acabar.

Qué no promete:

- **No promete que el equipo viaje menos.** Lo hace posible si alguien responde y si a la banda le vale lo que ofrece.
- **No promete que nadie falle.** David pidió «una garantía total», y no existe. Hay un trato escrito, una reconfirmación y un plan B.

## Dolores e hipótesis

### Qué dolores ataca

| Dolor | Qué hace el producto | De qué depende |
|---|---|---|
| 1. Transportar lo que no encaja | Lo que no encaja se busca en la ciudad de destino y alguien lo lleva a la sala. Esa pieza no viaja | H17, H18 y H20 |
| 2. La paliza de la ida y la vuelta | Si una pieza se alquila fuera del cartel, nadie del cartel la carga. La paliza no desaparece: la hace quien cobra por ella. Dentro del cartel, la hoja deja a la vista quién pone qué | H17 y H19 |
| 3. La noche fuera con el vehículo cargado | Nada de forma directa. Con menos piezas en el vehículo hay menos que perder | Fuera del MVP |
| Ir sobrecargado en un turismo. Nuevo en esta sesión | Una pieza grande menos en el coche | H18 |
| Gestionarlo uno solo | La hoja reúne en un sitio lo que hoy se reparte entre el grupo y las conversaciones privadas | H15 y H16 |

### Hipótesis nuevas

Ninguna tiene más apoyo que lo que David dice que haría.

| ID | Hipótesis | Origen | Qué la pone en duda |
|---|---|---|---|
| H17 | Alguien de fuera del cartel lleva una pieza suya a la sala y la recoge al acabar, a cambio de entre 30 y 50 € y la entrada | Declarado por David como quien alquila: «quizás sí», y pediría algo más | La objeción del propio David: quién haría eso «a cambio de prácticamente nada». H6: quien pone una pieza paga porteo, horas y desgaste. Una plataforma de alquiler entre músicos cerró en 2015 |
| H18 | Una banda deja en casa una pieza suya si alguien se la alquila en destino y conoce de antemano sus especificaciones | Declarado por David: la pantalla de bajo, «seguramente» | H4 y la especificidad: ni el mismo modelo basta. Solo hay respuesta para una pieza con plan B |
| H19 | Las bandas de un cartel pagan a medias una pieza alquilada, contra una recaudación de 200 € como mucho | Vivido una vez: 30 € por una batería. Lo demás, Declarado | Es un solo caso, y con un espacio que ya tenía la batería en la sala, no con un particular que la lleva |
| H20 | Un «se busca» público llega a alguien que tiene la pieza | Supuesto de Fable | El primer día el tablón no tiene visitas, y aparecer en buscadores lleva tiempo. Fuera de casa depende de que la banda local reenvíe el enlace |
| H21 | Un trato escrito, una reconfirmación y un plan B bastan para fiarse de un desconocido, sin fianza ni historial | Declarado por David para una pieza con plan B | David pidió «una garantía total». No respondió para una pieza sin plan B, como la base de batería |
| H22 | Quien responde a un «se busca» acepta identificarse para cerrar el trato | Supuesto de Fable | Nada todavía |
| H23 | A una banda de gira le compensa alquilar piezas en cada ciudad frente a llevarlo todo en furgoneta | Afirmado por David: la gira es el caso más útil | No hay ninguna cifra: ni el coste de una furgoneta ni más precio que los 30 € de un solo caso. Una pieza solo se queda en casa si está cubierta en todas las ciudades. En la carretera no hay plan B. Y la banda de gira no tiene bultos que cambiar |

### Qué pasa con las de la sesión 1

- **H13 y H14** dejan de ser un riesgo que el MVP evita y pasan a ser su apuesta, como H18 y H17.
- **H15** sigue en pie: el producto pide cambiar una costumbre de veinte años, y además introduce dinero donde hoy hay favores.
- **H16** la cubre la hoja: el detalle entre instrumentistas queda escrito a la vista del cartel.
- **H1** se matiza, como se explica arriba.

## Quién participa y quién se identifica

La regla: mirar y responder no exige identificarse; comprometerse sí. Está razonada en `docs/adr/0001-identidad-al-comprometerse.md`.

| Usuario | Sin identificarse | Identificado |
|---|---|---|
| Quien organiza. Puede ser cualquiera del cartel | Nada | Crear la hoja, publicar los «se busca» y cerrar tratos |
| Músicos de las bandas del cartel | Describir su equipo y decidir pieza a pieza | Nada: por el cartel responde quien organiza |
| Quien alquila: un músico de la ciudad, un espacio con backline o un proveedor de la escena | Ver un «se busca» y responder con su pieza y su precio | Cerrar el trato cuando lo eligen, reconfirmarlo y marcar el resultado |

- **La sala no es usuario en el MVP.** Lo que tiene la sala lo apunta quien organiza. Si alquila una pieza, responde a un «se busca» como cualquiera.
- **Quien está identificado y tiene un plazo recibe avisos:** respuesta nueva, te han elegido, toca reconfirmar, cambio de horario, el día y el día después. Quien no se identifica no los recibe, porque no hay por dónde.
- **La reputación va en los dos sentidos.** Tras el concierto cada parte dice si la otra cumplió. En el lado del cartel recae en quien firma, que es quien organiza y responde por las bandas (pregunta 276). Se guarda desde el primer trato, y se enseña más adelante, cuando haya volumen.

## Recorridos

### La hoja, en los dos casos de David

El de Alicante es una reconstrucción: así habría sido, no ocurrió.

| # | Paso | En Alicante, la banda de David viaja | En casa, David organiza |
|---|---|---|---|
| 1 | Al cerrar la fecha, alguien del cartel crea la hoja con el día, la sala y las bandas, y pasa el enlace al grupo | La crea David | La crea David y apunta lo que tiene la sala |
| 2 | Cada banda describe su equipo, sin identificarse | Su banda usa el que ya tiene guardado. La anfitriona describe el suyo | Igual. La banda de fuera describe el suyo |
| 3 | Pieza a pieza: quién la pone, y cada banda dice «nos vale» o «traemos lo nuestro» | La base de batería la pone la anfitriona. La pantalla de bajo y el combo que hay no les valen | «Unos bultos por otros». Nadie quiere poner la base de batería |
| 4 | Lo que el cartel no cubre o no quiere cargar sale como «se busca», con una fecha límite y un plan B. No lleva precio | Pantalla de bajo. Plan B: tocar con la única que hay. Si tampoco quieren llevar el combo, otro «se busca». Plan B: viaja el suyo | Base de batería, a pagar entre las bandas. Plan B: la pone una banda del cartel, decidida de antemano |
| 5 | Alguien de la ciudad responde con su pieza, sus especificaciones y su precio | Un músico de la zona | Un músico de su ciudad |
| 6 | Quien organiza elige. Las dos partes se identifican y cierran el trato | | |
| 7 | Días antes se fijan los horarios y quien alquila reconfirma. Si no lo hace, entra el plan B con margen | Vuelve a viajar la suya | La pone la banda designada |
| 8 | El día: lista de carga y hoja, también sin cobertura. Quien alquila entrega antes de la prueba de sonido y cobra en mano | Cargan sin la pantalla | Nadie del cartel carga la base |
| 9 | Al acabar, quien alquila recoge la pieza. Al día siguiente cada parte marca si la otra cumplió | | |

### Quien alquila

| # | Qué hace | Qué necesita ver | ¿Identificado? |
|---|---|---|---|
| 1 | Encuentra el «se busca»: en el tablón público de su ciudad, en un buscador o porque se lo reenvían | Pieza y especificaciones, día, sala y hasta cuándo se puede responder | No |
| 2 | Responde: describe su pieza, con modificaciones y estado, y dice su precio | Si alguien del cartel lo conoce, lo indica | No |
| 3 | Lo eligen y recibe el trato | Pieza, entrega antes de la prueba de sonido, recogida al acabar, cuánto cobra, y que quien organiza se lo paga y responde si algo se rompe | No |
| 4 | Se identifica y cierra el trato | Que queda registrado a su nombre | Sí |
| 5 | Días antes recibe un aviso y reconfirma con un toque | Los horarios definitivos: prueba de sonido, concierto y final | Sí |
| 6 | El día entrega la pieza y cobra en mano | Dirección, hora de entrega y teléfono de contacto, también sin cobertura | Sí |
| 7 | Al acabar recoge la pieza. Al día siguiente recibe un aviso y marca en el propio trato si el cartel cumplió | Hora de recogida | Sí |

### Reglas del «se busca» y del trato

- **Cualquier pieza se puede buscar,** también las específicas. La banda decide qué busca, y las especificaciones de cada respuesta le dicen si le vale.
- **El «se busca» es público.** Tiene su página, y hay un tablón con las peticiones abiertas de cada ciudad. Enseña la pieza, las especificaciones, el día, la sala y la fecha límite. Nunca nombres de personas ni teléfonos.
- **El precio lo pone quien alquila,** al responder. El «se busca» no lleva importe. El cartel elige entre las respuestas, o no elige ninguna.
- **Todo «se busca» lleva fecha límite y plan B.** Si ese día no hay trato cerrado, entra el plan B con margen. El plan B tiene nombre: qué banda pone la pieza o con qué se toca.
- **Dentro del cartel no hay dinero.** Fuera sí, y el producto no lo mueve: se paga en mano al entregar.
- **El trato es entre quien organiza y quien alquila.** Quien organiza paga, responde si algo se rompe y se lleva el resultado. Cómo se reparten las bandas el coste o una rotura lo arreglan con quien organiza, fuera del trato (pregunta 276).
- **La zona la decide quien alquila,** no quien busca.
- **El aval es un dato, no un filtro.** El trato dice si a quien alquila lo conoce alguien del cartel. Exigirlo dejaría el producto dentro del círculo de confianza, con menos surtido.
- **Los horarios exactos se fijan al reconfirmar,** no al cerrar el trato, porque se conocen la semana anterior.
- **El producto no es parte del trato.** Guarda qué se acordó, quién lo confirmó y cuándo. Sirve de constancia, no obliga a nadie a cumplir.

## Alcance

Propuesta de Fable, corregida por David, que la aceptó «de momento» con su orden de recorte. No está medido: si cabe en el plazo lo dirá la sesión 2b.

### Para quién

El usuario principal es la banda que encadena fechas. Lo decidió David: su fecha de Alicante es una sola noche, y a quien más le cambia el producto es a quien hace 14 fechas seguidas en furgoneta, como bandas de su entorno. Afirmado.

La gira es el caso general y la fecha suelta, su caso más sencillo. El MVP se prueba con una fecha suelta porque es la unidad de la que está hecha una gira, y porque es lo que David puede probar él mismo. La decisión está en `docs/adr/0003-la-gira-es-el-caso-general.md`.

### Núcleo: sin esto no hay producto

1. **Hoja del concierto:** día, sala, dirección, persona de contacto y horarios; bandas del cartel; piezas con sus especificaciones; quién pone cada una; «nos vale» o «traemos lo nuestro»; y la lista de lo que carga cada banda.
2. **«Se busca» público,** con su página, su fecha límite y su plan B.
3. **Respuesta sin identificarse,** con el precio que pone quien alquila.
4. **Trato con identificación** de las dos partes.
5. **Reconfirmación,** con los horarios definitivos.
6. **Resultado** marcado por las dos partes.
7. **Consulta sin cobertura** de la hoja, la lista de carga y el trato.
8. **La lista de tus conciertos,** con lo cubierto y lo abierto en cada uno. Es lo mínimo para llevar una gira a mano.

### Entra, pero cae si no cabe

En este orden. Cae antes lo que menos toca la promesa de que no te fallen.

| Orden | Qué cae | Con qué se sustituye |
|---|---|---|
| 1 | El aval visible | Nada: se pregunta al hablar |
| 2 | El tablón por ciudad | Cada «se busca» sigue teniendo su página pública y su enlace |
| 3 | Agrupar las hojas en una gira | La lista de conciertos, sin agrupar |
| 4 | El equipo de la banda guardado y reutilizable | Copiar una hoja anterior |
| 5 | Los avisos automáticos | Cada paso genera un mensaje con enlace para enviarlo a mano |

En el MVP una gira solo agrupa hojas, y cada hoja se gestiona por separado. David: «así tendríamos las giras ya guardadas», y qué se hace con ellas lo decidirán más adelante el producto y sus usuarios.

### Después del MVP

| Tramo | Qué incluye | Por qué no antes |
|---|---|---|
| Iteración 2: la gira | La misma petición en todas las ciudades de una gira, y qué pieza puede quedarse en casa porque está cubierta en todas. Apuntarse con las piezas y la zona de cada uno, y recibir un aviso cuando alguien busca algo así. La reputación visible | Multiplica por cada ciudad una hipótesis que aún no está probada en una sola. El aviso por zona no le llega a nadie hasta que hay gente apuntada, y una gira no puede depender de que la banda local de cada ciudad reenvíe un enlace |
| Más adelante | Fianza y pagos dentro del producto | Obliga a guardar dinero de terceros. A David le parece interesante y caro |
| Más adelante | Directorio de piezas por ciudad | Vacío el primer día |

### Fuera, y por qué

- **La noche con el vehículo cargado, el dolor 3.** Un sitio seguro «genera demasiadas dependencias».
- **Transporte por alguien que no pone la pieza.** Crea una doble dependencia.
- **Lo que ya quedó fuera en `01-problema.md`:** compra-venta, promoción, cerrar fechas y seguros.

Dos exclusiones más las propuso Fable, y David las aceptó al cerrar la entrevista:

- **El encaje automático entre piezas.** Si una pieza vale o no lo decide cada banda con las especificaciones delante.
- **Un chat propio.** La conversación sigue en la mensajería que ya usan.

## Condiciones para la sesión 2b

No son decisiones de stack. Son lo que el stack tiene que permitir.

- **Móvil primero.**
- **Consulta sin cobertura** de la hoja, la lista de carga y el trato, y páginas que carguen con mala señal.
- **Las páginas públicas tienen que encontrarse en buscadores** y verse bien al compartir el enlace. Lo señaló David: para llegar a la gente hará falta, y condiciona el stack.
- **Identidad comprobada** en el momento de comprometerse, por un canal que sirva también para los avisos.
- **El producto no mueve dinero.**
- **Los nombres y los teléfonos nunca son públicos.**

## Sin cobertura

En el MVP, sin cobertura se consulta; no se edita. David lo aceptó «de momento».

- **Se puede consultar sin cobertura** lo que ya se ha abierto: la hoja, la lista de carga y el trato, con la hora de la última actualización a la vista.
- **Cualquier cambio necesita cobertura.** Si no la hay, la pantalla lo dice y no pierde lo que se haya escrito.
- **Las páginas pesan poco,** para que carguen con mala señal. «Poca cobertura» casi siempre es conexión lenta, no ausencia total.
- **Queda fuera editar sin conexión y sincronizar después.** Si dos personas cambian la misma pieza sin cobertura hay que resolver cuál vale, y eso es caro de construir bien.

Por qué basta: lo que cambia cosas ocurre días antes y en casa, como decidir pieza a pieza, responder, cerrar el trato o reconfirmar. El día del concierto se consulta: qué se carga en el local, a qué hora es la prueba, a quién se llama. El resultado se marca al día siguiente.

El riesgo es un cambio de última hora, el mismo día y sin cobertura. Se seguiría resolviendo por teléfono, y la hoja se actualizaría al recuperar la señal.

## Demo

Un vídeo de alrededor de un minuto, sin público delante. Es el caso de Alicante reconstruido, con dos móviles, uno al lado del otro: uno hace de la banda que viaja y el otro, de quien alquila. Las bandas, la sala y las personas son inventadas. A David el ejemplo le parece bueno. Hasta el 29 de diciembre este documento decía dos minutos, en vivo y sobre lo desplegado (pregunta 284).

- **Se graba el 31 de diciembre,** en local, con los conciertos de ejemplo y el guion automático. Lleva rótulos, porque en redes se ve sin sonido.
- **Se publica a partir del 7 de enero,** en un post en redes, con algún teaser antes. El post enlaza el repositorio y no la web, que no está abierta a desconocidos (#137).

El guion, con los tiempos que tenía para dos minutos. El vídeo sigue su recorrido y lo acorta:

| Tiempo | Móvil | Qué se ve |
|---|---|---|
| 0:00 | | El problema en una frase: un turismo cargado hasta los asientos para una sola fecha |
| 0:10 | La banda | La hoja ya creada: el cartel, las piezas y quién pone cada una. La pantalla de bajo que hay no vale |
| 0:25 | La banda | Sale el «se busca», con su fecha límite y su plan B |
| 0:40 | Quien alquila | Abre el enlace del «se busca» que le han pasado, sin registrarse, y responde con su pieza y su precio. El tablón de la ciudad no entra en la entrega (pregunta 212) |
| 1:00 | La banda | Llega la respuesta, se elige y se propone el trato |
| 1:10 | Quien alquila | Se identifica y cierra el trato |
| 1:25 | La banda | La pieza aparece cubierta, y la lista de carga ya no lleva la pantalla |
| 1:35 | Los dos | Modo avión: la hoja y el trato se siguen leyendo |
| 1:45 | La banda | La lista de sus conciertos: tres fechas seguidas, dos cubiertas y una con el «se busca» abierto. Es adonde va el producto |
| 1:55 | | Lo que la demo no prueba: nadie real ha respondido todavía a un «se busca» |

- **El punto de partida son los conciertos de ejemplo,** marcados como ejemplo y cargados en local. Si lo desplegado lleva uno permanente, para enseñar algo a quien llegue sin haber creado nada, está sin decidir. El vídeo no lo necesita.
- **Deja fuera la reconfirmación y el día siguiente.** No caben en dos minutos y necesitarían adelantar el calendario.

## Criterios de éxito para el 31 de diciembre

Todos se pueden comprobar ese día con sí o no, y ninguno depende de que responda alguien real. Los propuso Fable. David no los discutió y añadió una medida para después.

1. **Está desplegado** y se abre desde un móvil en una dirección pública.
2. **Alicante cabe entero.** David lo reconstruye de principio a fin con dos móviles, de la hoja al resultado, sin tocar los datos a mano.
3. **Su concierto en casa cabe entero,** con lo que tiene la sala, el plan B con nombre y el coste repartido entre bandas.
4. **Una gira de tres fechas cabe:** tres hojas, y la lista enseña qué está cubierto y qué sigue abierto en cada una.
5. **La identidad se pide donde toca.** Se responde a un «se busca» sin identificarse, y no se puede cerrar un trato sin hacerlo.
6. **El «se busca» es público de verdad.** Se lee sin sesión, enseña una vista previa al compartir el enlace y no muestra nombres ni teléfonos.
7. **Sin cobertura se consulta.** En modo avión se leen la hoja, la lista de carga y el trato ya abiertos, con la hora de la última actualización.
8. **Es accesible.** Los recorridos principales cumplen WCAG 2.2 AA, con una comprobación automática sin errores y una revisión manual con teclado y lector de pantalla.
9. **El vídeo de la demo está grabado,** dura alrededor de un minuto y sale de los conciertos de ejemplo. Hasta el 29 de diciembre pedía la demo en dos minutos (pregunta 284).
10. **Lo que haya caído está escrito,** con su sustituto.

### Lo que se mide después

No son criterios para el 31 de diciembre. Son validación y siguen el plan de `02-validacion.md`.

- **Que alguien real responda a un «se busca».** La primera señal será el próximo concierto real de David. Pone a prueba H17 y H20.
- **Que el equipo viaje menos:** qué piezas se quedan en casa. Pone a prueba H18.
- **Que se gaste menos en transporte.** Lo añadió David: menos vehículos, vehículos más pequeños y menos combustible. La cuenta tiene que ser completa: lo que se ahorra en transporte menos lo que se paga a quien alquila. Pone a prueba H19 y H23.

## Decisiones abiertas y su último momento responsable

David pidió que las decisiones se tomen en el último momento responsable. Lo aceptado «de momento» puede cambiar.

| Decisión abierta | Lo que hay hoy | Último momento responsable |
|---|---|---|
| Si el alcance cabe en el plazo | Sin medir. Hay un orden de recorte | Sesión 2b, al estimar, antes de empezar a construir |
| Cómo se comprueba la identidad | Sin decidir: correo o teléfono | Sesión 2b, antes de montar el esqueleto técnico |
| Por qué canal llegan los avisos | Sin decidir | Sesión 2b |
| Cómo se consigue que las páginas públicas se encuentren en buscadores | Es un requisito, no una solución | Sesión 2b, al elegir el stack |
| Qué datos lleva cada tipo de pieza, y si la base de batería es una pieza o varias | Sin decidir. Tiene que bastar para saber si una pieza vale | Al escribir el ticket de la hoja del concierto |
| Cómo se llama a quien lleva la hoja | «Quien organiza», que se confunde con quien monta el concierto | Antes de escribir los textos de las pantallas |
| Cómo se le enseña una fecha suelta a quien la organiza | Sin decidir: como una gira de una fecha o sin nombrar la gira | Al construir la lista de conciertos |
| Fecha límite y plazo de reconfirmación por defecto | Sin decidir | Al construir el trato |
| Qué se pregunta a cada parte al marcar el resultado | Si la otra parte cumplió, sin más detalle | Al construir el trato |
| La frase del concepto | Provisional, sin validar | Antes de preparar la demo |
| «Poner», «alquilar» y «trato» como palabras del producto | Aceptadas por David «de momento» | Antes de escribir los textos de las pantallas |
| Los valores visuales: tipografías, colores y formas | Solo hay principios, en `04-direccion-visual.md` | Al construir el sistema de diseño |
| Condiciones de uso y política de datos | No existen. Se guardan nombres y teléfonos | Antes de que lo use alguien que no sea David. En el #137 |
| El nombre del producto | Provisional | Antes de hacerlo público |

## Lo que esta sesión no sabe

- No se ha hablado con nadie que alquile equipo ni con nadie que pudiera hacerlo. Todo lo que se dice de ese lado sale de David poniéndose en su lugar.
- Solo hay una cifra de precio, 30 €, de un solo caso.
- No se sabe si un «se busca» público llegaría a alguien.
- Lo que se dice sobre el valor del trato como constancia es conocimiento general de Fable, sin comprobar. No es asesoría legal.
- No se sabe si el turismo de Alicante se habría sancionado. Están comprobados la infracción y su importe, no que ese caso lo fuera.
- No se sabe si a una banda de gira le salen las cuentas: no hay coste de furgoneta ni más precio que uno.
- No se ha hablado con ninguna banda que gire ahora. La última gira de David es antigua.
- No se sabe si el alcance cabe en el plazo.

## Rastro de la entrevista

| # | Pregunta | Apuesta de Fable | Qué dijo David |
|---|---|---|---|
| 1 | Si tres semanas antes hubieras sabido pieza a pieza lo que había en Alicante, ¿qué habría cambiado? | Habría viajado lo mismo. Cambia que se sabe antes, que la otra banda no mueve lo que no se va a usar y que no falta ninguna pieza | Habría viajado lo mismo, sí. Pero la otra banda no movió nada de más y con la batería no pasó nada. Y devolvió la pregunta: para que el equipo viaje menos hay que extender la logística a terceros, que no recaiga solo en las bandas y en quien organiza |
| 2 | ¿Quiénes son esos terceros? | La escena de la ciudad de destino: bandas y locales de fuera del cartel, que hoy solo prestan en una emergencia | Ninguno le convence tal cual. A la escena le falta incentivo; a la sala y al alquiler, encaje, calidad o precio; el transporte y la custodia añaden dependencias. Salva a los pocos proveedores pequeños de la escena |
| 3 | ¿Dejamos a los terceros fuera del MVP y rebajamos la promesa a una hoja del concierto que no promete mover menos equipo? | Sí: ningún software que quepa antes del 31 de diciembre hace que el equipo viaje menos | No. La hoja del concierto es un subproducto: el medio para decir lo que hace falta. Falta la otra mitad: saber quién lo tiene y si está dispuesto a prestarlo y a llevarlo a la sala, a cambio de algo y con garantías para todas las partes |
| 4 | ¿Qué es ese «algo»? | Dinero en mano esa noche, poco y pactado antes | Entre bandas no se paga. Sí pagaron una vez 30 € por alquilar la batería de un espacio del circuito que tiene backline propio |
| 5 | ¿Funcionaría el dinero con un músico de fuera del cartel? Como banda que viaja, pagar 30 € por una base que te llevan a la sala; como quien presta, llevar una pieza tuya por 30 € | Pagar sí, cobrar por llevarla no: 30 € no compensan la tarde | Pagaría 30 € o incluso 50, con una garantía total de que no le fallan. Prestar, quizás sí, con la entrada gratis y probablemente por algo más. El coste se reparte entre las bandas que tocan. Dentro del cartel no hay dinero: «unos bultos por otros» |
| 6 | ¿Te bastarían un trato por escrito, un aval de alguien del cartel y una reconfirmación para dejar la base en casa? | Sí, y el aval es lo que más pesa. La fianza y el historial quedan fuera | El aval no puede ser obligatorio: quedarse en el círculo de confianza limita el surtido y las probabilidades de encontrar a alguien. La fianza y el historial le parecen interesantes y caros, para otra iteración |
| 7 | Con un desconocido, trato escrito y reconfirmación, sin fianza ni historial, ¿qué dejaría tu banda en casa? | Lo que tiene plan B en la sala, como la segunda pantalla de bajo. Lo que no lo tiene, como la base de batería, no | La pantalla, seguramente. Añadió un motivo que no había salido: el turismo iba cargado hasta casi los asientos, con peligro real y riesgo de multa. De la base de batería no dijo nada entonces |
| 8 | ¿Cómo se entera quien tiene la pieza? | Con un «se busca»: una petición con enlace que el cartel mueve por la escena de la ciudad. El directorio, en otra iteración | «Se busca», y además un aviso a quienes estén por la zona con una pieza así. La zona la decide quien alquila: es cosa suya el área que está dispuesto a cubrir. Sobre la batería: quizá las dos bandas habrían alquilado una a medias |
| 9 | ¿Cortamos el MVP por lo que funciona el primer día sin nadie apuntado al otro lado, con solo quien organiza autenticado? | Sí. El aviso por zona pasa a la iteración 2; la fianza y el historial, más adelante | Pidió ver los usuarios y quién se autentica, y objetó: sin identidad se desperdician datos, nada asegura que la gente se dé de alta después, la reputación no empieza nunca y el trato no vive en ningún sitio. Fable corrigió la apuesta: la identidad se comprueba al comprometerse, no al entrar. David aceptó el corte con ese cambio |
| 10 | ¿Es esta la frase: «Quién pone qué en el concierto, y quién de la ciudad pone lo que falta»? | Sí, con «poner», «se busca» y «trato» como palabras del glosario | No la validó. Preguntó si hacía falta hilar tan fino. La frase queda como provisional |
| 11 | ¿Es este el recorrido en el móvil para tus dos casos? Nueve pasos, de crear la hoja a marcar el trato como cumplido | Sí, con cuatro decisiones escondidas: cualquiera del cartel crea la hoja, el «se busca» lo mueve la banda local, lo específico no se busca y el MVP no avisa solo | Lo aceptó con correcciones. Hay que distinguir «poner» de «alquilar». Lo específico también se puede buscar: «¿y si tampoco quiero traerme el Twin?». Falta qué pasa si la sala no tiene batería y nadie la pone. Falta el recorrido de quien alquila, que entrega antes de la prueba de sonido y recoge al acabar, así que la hoja necesita los horarios de la prueba y del concierto |
| 12 | ¿Es este el recorrido de quien alquila? Siete pasos, del enlace que le llega a marcar el trato como cumplido | Sí. Los horarios exactos se fijan al reconfirmar, se cobra al entregar y quien alquila no está obligado a quedarse | Aceptó de momento lo anterior, con una condición: las decisiones se toman en el último momento responsable, y pueden cambiar. Cuatro correcciones. «Le llega el enlace» limita: la necesidad tiene que estar expuesta al público. Quien se ha comprometido debería recibir avisos, y también los demás actores con plazos. Preguntó dónde se marca «cumplido». Y la reputación va en los dos sentidos: también las bandas y sus miembros |
| 13 | ¿Aceptas este alcance y este orden de recorte? | Sí: un núcleo de siete piezas y cuatro que caen por orden, del equipo guardado a los avisos | Reconoció que ha crecido bastante y añadió que para llegar a la gente hará falta aparecer en buscadores, lo que condiciona el stack. Pidió revisar el alcance por escrito y después lo aceptó «de momento», con el orden de recorte |
| 14 | ¿El «sin cobertura» del MVP es solo consultar? | Sí: se consulta lo ya abierto, cualquier cambio necesita cobertura y queda fuera editar sin conexión y sincronizar después | Sí, «de momento basta con consultar» |
| 15 | ¿La demo es Alicante reconstruido, en dos móviles y con datos inventados? | Sí, en vivo, sobre un concierto de ejemplo permanente, y sin la reconfirmación ni el día siguiente | El ejemplo le parece bueno. Corrigió que el precio lo pone quien alquila, no el «se busca». Y añadió que lo genial sería organizar una gira amateur llevando lo justo, con el backline cubierto al llegar a cada ciudad |
| 16 | ¿La gira es el norte del producto, y el MVP la permite sin construirla como algo propio? | Sí: una gira es la lista de tus próximos conciertos, y la gira como entidad queda para la iteración siguiente | La gira es el caso más complicado y el más útil. Su fecha de Alicante es una sola noche. A quien se le resuelve la vida es a quien hace 14 fechas seguidas en furgoneta, como bandas de su entorno |
| 17 | ¿Declaramos la gira como el caso para el que es el producto, y empezamos a probar por la fecha suelta? | Sí. En el MVP, la lista de tus conciertos; la gira como algo propio, en la iteración 2 | «Algo es algo». Pero es más fácil tratar la fecha suelta como el caso más sencillo de una gira que al revés, aunque parezca poco lean. Si llega, el MVP agrupa las hojas en una gira aunque se gestionen una a una: no lo ve caro, y deja las giras guardadas para decidir después qué se hace con ellas |
| 18 | ¿Son estos los criterios de éxito para el 31 de diciembre? Diez, comprobables con sí o no | Sí. Que alguien real responda y que el equipo viaje menos no son criterios para ese día: son validación | No discutió los diez. Añadió una medida más para después: que se gaste menos en transporte, con menos vehículos, vehículos más pequeños y menos combustible |

Las preguntas 19 a 22, sobre la dirección visual y el cierre, están en `04-direccion-visual.md`. En la 22 David confirmó el entendimiento compartido: «sí, de momento es así».

Las apuestas de Fable que más cambiaron al fallar fueron la 3, que cambió el producto; la 9, que cambió quién se identifica; y la 17, que puso la gira por delante de la fecha suelta.
