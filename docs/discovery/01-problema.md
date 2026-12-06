# El problema

Qué problema quiere resolver backline (nombre provisional), a quién le ocurre y con qué certeza lo sabemos. Este documento interpreta `00-idea.md`, que sigue siendo la fuente, y se limita al problema: no propone solución, pantallas ni tecnología. Eso queda para la sesión 2.

- **Fechas:** entrevista del 4 y 5 de diciembre de 2026, revisada por David el día 6.
- **Método:** trece preguntas a David, de una en una, con Fable (un agente de IA, Claude Fable 5.2) como entrevistador y abogado del diablo. Además, una investigación documental breve en foros, prensa y webs de seguros.
- **Fuente:** una sola persona, David. No hubo entrevistas con otros músicos.

## Resumen

**Causa raíz.** En este circuito el backline no vive donde se toca. Cada concierto obliga a que alguien del cartel lo mueva desde su local de ensayo, y las reglas tácitas solo deciden quién carga con ese coste, no lo reducen. Usar lo que ya hay en la ciudad de destino falla por tres motivos: el detalle llega tarde, el acuerdo solo alcanza al equipo de las bandas del cartel y el equipo ajeno cambia tu sonido.

**Los tres dolores que deben guiar el MVP.**

1. Transportar lo que no encaja, descubierto tarde, contra una recaudación de 200 € como mucho. Es el más caro.
2. La paliza de cargar, llevar y montar, que recae siempre en quien presta o en quien viaja. Es el más frecuente.
3. La noche fuera con el vehículo cargado de piezas únicas y sin seguro. Es el que más ansiedad da.

El segundo y el tercero se intercambian: la ansiedad de la noche se puede evitar descargando el vehículo en casa o en el local de alguien, a costa de más paliza y de depender de un tercero.

**Lo más incierto.** Hay tres supuestos sin ninguna evidencia a favor, y de ellos dependería cualquier intento de mover menos equipo: que una banda acepte tocar con equipo de otros (H13), que alguien preste a quien no conoce (H14) y que el dolor baste para cambiar una costumbre que funciona desde hace veinte años (H15).

## Cómo leer este documento

Cada afirmación lleva su origen. Nada de lo que sigue está contrastado con una segunda persona.

| Etiqueta | Qué significa |
|---|---|
| Vivido | David lo ha vivido en primera persona |
| Afirmado | David lo da por cierto por su conocimiento de la escena o porque se lo han contado. Es de segunda mano |
| Documental | Aparece en una fuente pública, citada con enlace y fecha. Es evidencia débil: foros, prensa y marketing de aseguradoras |
| Supuesto | Deducción de esta discovery que nadie ha confirmado |

**Sesgo declarado.** David es músico de este circuito y a veces organiza conciertos. Su última gira es antigua y no es batería. Lo que sabe de giras largas, robos, averías y fallos de última hora se lo han contado.

**Estado del proyecto.** Es un proyecto personal de David, con plazo propio: un MVP antes del 31 de diciembre de 2026. Hoy no tiene usuarios fuera de él, y la validación con otros músicos es una fase condicional, descrita en `02-validacion.md`.

**Citas.** Las citas de David proceden de la entrevista, con las erratas de tecleo corregidas. Las de `00-idea.md` se copian tal cual.

**Vocabulario.**

- **Backline:** el equipo grande que se comparte en el escenario, es decir, la base de la batería y los amplificadores con sus pantallas.
- **Base de batería:** bombo, timbales y herrajes. La caja, los platos y el pedal son personales.
- **Pantalla, cabezal y combo:** la pantalla es el mueble de altavoces y el cabezal es el amplificador que va encima. El combo junta los dos en una sola pieza.
- **Cartel:** las bandas que tocan una misma noche.
- **Local:** el local de ensayo, donde vive el equipo.
- **Recaudación:** lo que la banda cobra esa noche. David la llama «caja»; aquí se evita esa palabra para no confundirla con la caja de la batería.

## Causa raíz

En este circuito el backline no vive donde se toca. Cada concierto obliga a que alguien del cartel lo mueva desde su local de ensayo, y las reglas tácitas solo deciden quién carga con ese coste, no lo reducen. Usar lo que ya hay en la ciudad de destino falla por tres motivos: el detalle llega tarde, el acuerdo solo alcanza al equipo de las bandas del cartel y el equipo ajeno cambia tu sonido.

David confirmó esta formulación al final de la entrevista.

### Qué quedó de las hipótesis de partida

La discovery partía de tres ideas para poner a prueba.

| Hipótesis de partida | Qué quedó |
|---|---|
| La causa común es que cada concierto obliga a mover equipo grande y pesado lejos | Se sostiene, pero sobra «lejos». La paliza de sacar la batería del local y devolverla esa noche existe también tocando en casa. La distancia multiplica el coste; no lo crea |
| La coordinación y los costes económicos son consecuencias | A medias. Los costes económicos sí son la factura del transporte. La coordinación es además causa: como el acuerdo llega tarde y solo alcanza al cartel, lo que no encaja acaba viajando |
| Propuesta de valor medible: «kilos y kilómetros que tu equipo no recorre» | En duda. Cada kilo que no viaja es una pieza desconocida en el escenario, y David cargó con su equipo incluso habiendo otro disponible. Depende de H13 y H14 |

Los tres dolores que David eligió al final existen porque el equipo se mueve. Las explicaciones alternativas que Fable defendió durante la entrevista, la falta de certeza y el miedo a prestar, no resultaron ser la causa. Son los motivos por los que no basta con usar lo que hay en destino.

### El caso que la sostiene: una fecha suelta en Alicante

Es el último concierto fuera de su ciudad que David contó con detalle. Vivido.

- Era un intercambio de fechas con otra banda, así que había acuerdo y buena voluntad.
- En Alicante había equipo. Aun así la banda se llevó una pantalla de bajo, porque la anfitriona usaba una sola y no bastaba, y un Twin Reverb, porque el combo que les prestaban era un Marshall con un sonido completamente distinto.
- Viajaron «totalmente cargados» para una sola fecha, en un turismo.
- El coche pasó la noche en un parking público con el cartel de que la empresa no responde de los robos.

No falló la confianza ni hubo negativa a prestar. Falló el encaje entre lo que había y lo que la banda necesitaba para sonar como suena.

### Por qué no basta con usar lo que hay en destino

1. **El detalle llega tarde.** Qué hay exactamente se sabe «durante la semana anterior... con suerte». Vivido.
2. **El acuerdo solo alcanza al cartel.** Si a la banda anfitriona le falta una pieza, nadie la busca en otras bandas o locales de la ciudad: «no se hace porque es cosa nuestra». Vivido. Que esa pieza exista en la ciudad en manos de terceros es un Supuesto.
3. **El equipo ajeno cambia tu sonido.** Una pantalla prestada da «un timbre al que no estás acostumbrado, aunque tenga los mismos altavoces», y un combo ajeno puede ser «los peores 45 minutos de tu vida». Vivido.

## Actores

| Actor | Papel con el backline | Qué le duele | Origen |
|---|---|---|---|
| Banda de gira, con 2 o más fechas seguidas | Lleva todo su backline y se espera que lo preste cada noche a quien abre | Furgoneta alquilada o conductor con furgoneta, muchas noches seguidas con el vehículo cargado, y prestar el equipo a diario | Vivido hace tiempo: última gira de 3 fechas, sin banda local y cargando con todo. El resto, Afirmado |
| Banda de fecha suelta | En teoría la cubre la banda local. Lleva instrumentos, pedales y lo específico | Lo que no encaja aparece tarde y acaba viajando en un turismo, que pasa la noche cargado | Vivido: Alicante |
| Banda local que presta | Pone la base de batería y las pantallas | Porteo desde el local y vuelta, salir pronto y volver tarde, vigilar sus ajustes y un desgaste que no se ve | Vivido |
| Músico que organiza | Hace de promotor además de tocar. Recibe y reparte los mensajes | Gestionarlo solo, a base de préstamos y buena voluntad | Vivido. David nunca ha organizado sin tocar: el promotor que no toca es un hueco |
| Batería | Dueño de la pieza más difícil de compartir | Su instrumento es el que se golpea y el más pesado de montar, y es quien toca más incómodo | Afirmado, porque David no es batería, y Documental |
| Sala o local donde se toca | Casi nunca pone backline | No aplica | Vivido: dos veces en toda su trayectoria, una pantalla prestada en Madrid y una batería alquilada en Valencia |
| Banda que alquila su backline, como las estadounidenses de gira por Europa | No lo comparte, porque responde de averías, roturas y robos ante quien se lo alquila | Queda fuera del problema: lo resuelve con dinero | Afirmado |

El circuito, en palabras de David, es «oculto» y pasa por «lugares no profesionales» y por salas y bares pequeños. Tres de los sitios que nombró en la entrevista aparecen en las rutas de gira de la sección de evidencia documental. Este documento no nombra bandas ni salas.

## Reglas tácitas y cuándo fallan

| # | Regla | Cuándo falla | Origen |
|---|---|---|---|
| 1 | Quien viene de gira pone el backline y lo presta a quien abre. Las bandas locales «ponen sus cosas encima» | Cuando lo de unos y otros no es compatible. Cuando la banda de gira lo ha alquilado y no puede prestarlo. Cuando no hay banda local, se carga con todo igualmente | Vivido y Afirmado |
| 2 | Quien viene para una sola fecha está cubierto por la banda local o por quien organiza | Cuando necesita algo específico, cuando lo que hay no basta o cuando suena distinto. Es el caso de Alicante | Vivido |
| 3 | Lo que el cartel no cubre es cosa de quien viaja. No se pide fuera del cartel | No falla: es la regla que convierte cada desencaje en transporte. No estaba en `00-idea.md`; salió en la entrevista | Vivido |
| 4 | Entre bandas locales se busca el reparto más equitativo | Con la batería, porque «todo el mundo es reacio a ponerla» | Vivido |
| 5 | De la batería se comparte la base. La caja, los platos y el pedal son de cada batería | Cuando la base no admite el ajuste que necesita el siguiente, por ejemplo un zurdo, o cuando tiene una configuración particular y el detalle no se habla a tiempo | Vivido y Documental |
| 6 | El que rompe paga | Entre desconocidos nadie puede exigirlo. A David nunca le ha vuelto nada roto; conoce a quien sí | Documental y Afirmado |

## Viaje del dolor

Fable propuso esta tabla al final de la entrevista. Al revisarla el 6 de diciembre de 2026, David confirmó la primera fila, describió el canal de la segunda y matizó la noche fuera. Las demás filas no las corrigió.

| Momento | Qué pasa hoy | Qué duele |
|---|---|---|
| Al cerrar la fecha | El backline se da por supuesto según las reglas tácitas | Nada todavía, porque nadie lo concreta |
| La semana anterior, con suerte | Se crea un grupo de WhatsApp con todos los integrantes. Los detalles técnicos de cada instrumentista se llevan a conversaciones privadas, para no hacer ruido | Aparece lo que no encaja, y pasa a ser cosa de quien viaja |
| El día, antes de salir | Carga en el local de ensayo | Paliza física; sales pronto de casa |
| En la carretera | Coche propio cargado, furgoneta alquilada o conductor con furgoneta | Combustible, peajes y alquiler contra una recaudación de 200 € |
| Montaje y prueba de sonido | Se monta lo compartido y cada banda pone lo suyo encima | Ajustes e incompatibilidades que se descubren allí |
| El concierto | Cambios entre bandas en pocos minutos | Batería reajustada con prisa, ampli que no suena como en la prueba, combo ajeno |
| Después del concierto | Desmontar y cargar. Quien presta se va el último | Vuelves tarde; desgaste invisible. Fuera de casa se hace tan tarde que las cocinas ya han cerrado, y la cena no siempre está cubierta |
| La noche fuera | Vehículo cargado en la calle o en un parking, o equipo descargado en casa o en el local de alguien | Miedo al robo de piezas únicas, sin seguro y sin nadie que responda. Si se descarga, más paliza y una dependencia al día siguiente |
| La vuelta | Descarga en el local | Más paliza |

Cuando algo falla en ruta, lo que se hace hoy es tirar de la red de favores: llamadas y mensajes a conocidos en la siguiente ciudad hasta que alguien presta. Suele funcionar, pero no siempre. Afirmado.

En el grupo de WhatsApp se habla también de horarios de prueba, alojamiento, parking y comida, y se hacen muchas bromas. El acuerdo final suele constar en el grupo, con una confirmación explícita. Vivido.

Donde ha fallado es en las conversaciones privadas. En un concierto en Valencia, dos baterías no cerraron bien el detalle entre ellos: la batería que se compartía tenía una configuración particular, faltaron piezas y uno de los dos tuvo que volver al local a por ellas. La prueba de sonido se retrasó una hora. Vivido. Es un solo caso.

La noche y la paliza se intercambian. Para no dormir con el vehículo cargado se descarga y se vuelve a cargar, en casa o en el local de ensayo de alguien de la otra banda. Eso añade dos esfuerzos, una dependencia de un tercero y dos movimientos más del vehículo. Vivido, desde los dos lados:

- **Como banda que viaja.** En Alicante les ofrecieron dejar el equipo en casa de un miembro de la otra banda. La banda votó dejarlo en el coche, en el parking, porque les inspiró confianza y para no depender de nadie al día siguiente. Además se había hecho muy tarde.
- **Como quien acoge.** Organizando un concierto en su ciudad, David alojó en su casa a una banda, que tuvo que dejar el equipo en el local de ensayo de David, en otro municipio.

## Dolores priorizados

### Los tres que guían el MVP

Los eligió David al final de la entrevista. Cuál es el más caro, el más frecuente y el que más ansiedad da lo asignó Fable, y David lo aceptó con un matiz: el segundo y el tercero se intercambian.

| # | Dolor | Tipo | Por qué pesa | Origen |
|---|---|---|---|---|
| 1 | Transportar lo que no encaja. Es el más caro | Económico, con origen en la coordinación | Lo que no encaja aparece la semana anterior y pasa a quien viaja. Vehículo, combustible, peajes y parking se pagan con una recaudación de 200 € como mucho: «todo pesa» | Vivido |
| 2 | La paliza de la ida y la vuelta. Es el más frecuente | Esfuerzo y tiempo, con origen en el reparto | Cargar en el local, montar, desmontar y devolver. Sales pronto y vuelves tarde. Ocurre también tocando en casa, a quien presta, y nadie lo compensa. En gira se multiplica: «las palizas son dolor inevitable y exponencial» | Vivido |
| 3 | La noche fuera con el vehículo cargado. Es el que más ansiedad da | Ansiedad y riesgo económico | Piezas vintage casi únicas, sin seguro y casi sin facturas, en la calle o en un parking que no responde. La ansiedad existe salvo que se cambie por esfuerzo extra, descargando el vehículo | La ansiedad, Vivido. Los robos, Afirmado y Documental |

Los dolores económicos son la factura de mover el equipo. Los de coordinación deciden cuánto se mueve y quién lo paga: el acuerdo tardío hace viajar piezas que quizá no hacía falta llevar, y las reglas tácitas cargan el esfuerzo siempre sobre los mismos.

### Los demás

| Dolor | Tipo | Qué se sabe | Origen |
|---|---|---|---|
| Tocar con equipo ajeno y cambiar entre bandas | Coordinación; calidad del concierto | Duele «todas las veces, y a veces bastante». David no lo puso entre los tres, pero explica por qué se carga aunque haya equipo en destino | Vivido |
| Nadie quiere poner la batería | Coordinación | Es el instrumento que se golpea y el más pesado de montar y cargar. Los baterías son «los que más incomodidades tocando sufren» | Afirmado y Documental |
| Gestionarlo uno solo | Coordinación | «Duele mucho tener que gestionarlo uno sólo a través del préstamo y la buena voluntad» (`00-idea.md`). Recae en el músico que organiza | Vivido |
| Desgaste invisible | Económico | Quien presta o transporta no sabe cuánto acorta eso la vida de su equipo: «el desgaste es invisible» | Vivido, sin cifra |
| Sustos: rotura, compromiso que falla a última hora, avería en ruta, robo | Económico y coordinación | David ha vivido uno leve: faltaron piezas de una batería y la prueba se retrasó una hora. Conoce casos peores, en los que un miembro de la banda se queda sin tocar y el concierto sale degradado | El leve, Vivido. El resto, Afirmado |

### Costes candidatos: confirmados y descartados

La idea original mencionaba algunos costes y la discovery añadió otros para comprobarlos con David.

| Coste | Resultado | Origen |
|---|---|---|
| Combustible y uso del vehículo | Confirmado | Vivido |
| Furgoneta alquilada o conductor con furgoneta | Confirmado. Sin cifra | Vivido |
| Tiempo y esfuerzo físico de carga | Confirmado: «te pegas la paliza» | Vivido |
| Aparcamiento y peajes | Confirmado. No es menor: se mide contra 200 € de recaudación | Vivido |
| Cambios de equipo en la prueba y entre bandas | Confirmado: duele todas las veces | Vivido |
| Seguro del equipo | Casi nadie lo tiene y no encaja: se conservan pocas facturas y muchas piezas son vintage, casi únicas | Vivido y Afirmado |
| Límites de peso al volar | Descartado para este circuito. Quien vuela alquila instrumentos, los compra y los revende al terminar, o contrata un «360» con conductor, furgoneta y backline completo | Afirmado |
| Quién paga si algo prestado se rompe | No confirmado. A David nunca le ha vuelto nada roto | Afirmado y Documental |
| Fallos de última hora con una pieza que falta | Confirmado en un caso: una prueba de sonido retrasada una hora. La búsqueda documental no encontró ninguno | Vivido |
| Avería del equipo por el transporte | No confirmado | Afirmado |
| Avería del vehículo en ruta | No confirmado | Afirmado |
| Robo de equipo | No confirmado como pérdida sufrida. Sí como miedo | Afirmado y Documental |

Para David, las averías y los robos son riesgos temidos, no pérdidas sufridas.

## Lo que NO es el producto

**Alcance del problema.** Lo tienen las bandas que mueven backline, es decir, batería y amplificadores, sea cual sea su género. No lo tiene un cantautor con su guitarra ni un DJ. «Para músicos de todo tipo», que es como lo pide David, queda como criterio de tono: que cualquier músico lo entienda a la primera.

1. **No es compra-venta.**
2. **No es una herramienta de promoción.** No sirve para crear audiencia ni para llegar a promotores o salas: «que no sea un nuevo Instagram». Que los músicos se pongan en contacto para resolver el backline sí cabe.
3. **No busca fechas ni cierra conciertos.**
4. **No es para quien ya lo resuelve con dinero:** sala con backline, alquiler completo o equipo técnico propio. La frontera no separa el underground de lo profesional. David afirma que el dinero y la logística son un problema para casi todos los que no tienen un estatus bastante alto, «porque la profesionalidad tiene muchas capas».
5. **No es un seguro.** Sin facturas y con piezas únicas, no encaja.

Las líneas 1 y 2 vienen de `00-idea.md`. Las líneas 3, 4 y 5 las propuso Fable y David las aceptó, la 4 con su corrección.

El resto de restricciones de David (tono underground pero fiable, móvil primero, usable con poca cobertura) son restricciones de la solución y pasan a la sesión 2.

## Hipótesis

«Solo David» significa que no hay ninguna otra fuente, ni siquiera débil.

### Sobre la causa

| ID | Hipótesis | Origen | Qué la pone en duda |
|---|---|---|---|
| H1 | En este circuito la sala casi nunca pone backline, y alguien del cartel tiene que moverlo en cada concierto | Solo David. Vivido | Existe un hilo de foro sobre salas de Madrid con batería propia, del que solo se vio el título |
| H2 | Las reglas tácitas reparten quién carga, pero no reducen la carga total | Supuesto de Fable a partir de las reglas que describe David, que lo aceptó | Nada todavía |
| H3 | Lo que no encaja se concreta en la semana anterior, «con suerte», pasa a ser cosa de quien viaja, y nadie busca fuera del cartel | Solo David. Vivido | Nada todavía |
| H4 | El equipo ajeno cambia el sonido lo bastante como para que una banda prefiera cargar el suyo. Es peor con combos y más llevadero con cabezales | Solo David. Vivido | Nada todavía |
| H16 | El acuerdo general consta en el grupo de WhatsApp. Lo que falla es el detalle técnico entre instrumentistas, que se habla en privado | Solo David. Vivido, en un solo caso | Un caso no hace regla |

### Sobre los dolores

| ID | Hipótesis | Origen | Qué la pone en duda |
|---|---|---|---|
| H5 | La recaudación de un concierto de este circuito es de 200 € como mucho, y cualquier gasto de transporte se mide contra eso | Solo David. Vivido | Nada todavía |
| H6 | Quien presta paga porteo, horas, vigilancia y un desgaste que no se ve, y nadie lo compensa. De ahí la reticencia, sobre todo con la batería | David, Vivido, y Documental | En el mismo foro hay quien lo vive sin conflicto |
| H7 | La noche fuera con el vehículo cargado es el momento de mayor ansiedad. El robo es un riesgo temido más que sufrido, y el seguro no encaja. Se puede evitar descargando el vehículo, a costa de más esfuerzo y de depender de un tercero | David: la ansiedad y la descarga, Vivido; los robos, Afirmado. Documental para los robos | En Alicante la banda prefirió dejar el coche cargado en el parking antes que descargar. Los robos documentados son de bandas con prensa, no de este circuito. No hay ninguna cifra para España |
| H8 | El arreglo casi nunca falla el mismo día: el dolor es crónico y previsible, no un susto | David, Vivido. La búsqueda documental no encontró ningún caso | David vivió uno, con una hora de retraso en la prueba, y afirma que en su red hay más |
| H9 | Cuando algo falla en ruta, la red de favores suele resolverlo, pero no siempre | David, Afirmado, y Documental | No se sabe con qué frecuencia no lo resuelve |

### Sobre a quién le pasa y cuánto

| ID | Hipótesis | Origen | Qué la pone en duda |
|---|---|---|---|
| H10 | De gira, la banda lleva todo y se espera que lo preste. Una gira de este circuito concentra entre 13 y 17 conciertos en unas dos semanas | David, Afirmado; su última gira es antigua. Documental para la duración | Los carteles no dicen cómo viajaron ni quién puso el backline |
| H11 | El problema llega a casi todos los que no tienen un estatus bastante alto, no solo al underground | Solo David. Afirmado | Nada todavía |
| H12 | Por banda, el problema aparece pocas veces al año | David, Vivido. Documental: una banda activa anunció 5 fechas en seis semanas para presentar un disco | No se sabe cuántos conciertos al año da una banda activa |

### Las que más arriesgan

Ninguna tiene evidencia a favor. La propuesta de valor de partida, que el equipo viaje menos, solo es posible si se cumplen H13 y H14.

| ID | Hipótesis | Origen | Qué la pone en duda |
|---|---|---|---|
| H13 | Una banda aceptaría tocar con equipo de otros en lugar del suyo si supiera con tiempo y detalle qué hay | Supuesto de Fable | H4 y el caso de Alicante: David cargó con su equipo habiendo otro disponible y buena voluntad |
| H14 | Hay músicos dispuestos a prestar a quien no conocen o a quien no comparte cartel con ellos | Supuesto de Fable | H3: la norma es no pedir fuera del cartel. H6: quien presta paga todo el coste. En los foros se presta solo a conocidos |
| H15 | El dolor basta para cambiar una costumbre que lleva veinte años funcionando con acuerdos de palabra, en un mercado pequeño | Supuesto de Fable | «Lo normal es mutuo acuerdo o hacer sorteo» (foro, 2011). Una plataforma de alquiler de equipo entre músicos cerró en 2015 y, según una fuente secundaria, su CEO lo achacó a un mercado demasiado pequeño |

## Evidencia documental

Toda es evidencia débil: anécdotas de foro, prensa y marketing de aseguradoras. La búsqueda se hizo el 4 de diciembre de 2026. «Comprobada» significa que la cita se cotejó con la página original; «solo fragmento», que solo se vio el resumen del buscador y la página no se pudo abrir. Lo que cada fuente «sugiere» es deducción de esta discovery, no afirmación de la fuente.

Las bandas y las salas van sin nombre. Cuando el enlace las identificaría, se omite y se da solo el medio y la fecha.

### Reparto y préstamo de backline

- **Batacas, foro de bateristas, hilo «Compartir la batera,como se lleva????»,** mensajes del 16 y 17 de noviembre de 2006, 162 respuestas. Comprobada. <https://www.batacas.com/foros/compartir-la-batera-como-se-lleva/20360>
  - «Lo que si que tengo claro es que ni platos, ni caja, ni pedales se comparten NUNCA.»
  - «Si al otro tío no lo conoces de nada, el Rompe Paga, no sirve para NADA.»
  - «como yo soy zurdo nos obligaron a tocar primeros»
  - En contra, en el mismo hilo: «se rompió el parche delantero de bombo al meter el micro y la organización lo pagó sin problemas.»
  - Sugiere que las reglas 5 y 6 existen en castellano desde hace veinte años y que entre desconocidos el pago de una rotura no se puede exigir. Apoya H6.
- **Batacas, hilo «Concierto con varios grupos»,** 12 de marzo de 2011, 20 respuestas. Comprobada. <https://www.batacas.com/foros/concierto-con-varios-grupos/66407>
  - «Lo normal es mutuo acuerdo o hacer sorteo.»
  - «tener el charles o el ride donde toca, por ejemplo, no se hace en 10 minutos de cambio (lo habitual).»
  - Sugiere que el reparto se resuelve hablando, lo que va contra H15, y que el cambio entre bandas es corto para reajustar una batería.
- **TalkBass, foro de bajistas,** sin fecha. Solo fragmento. <https://www.talkbass.com/threads/do-you-let-other-bands-musicians-use-your-gear.925157/>
  - «blew the speakers in my cab. He offered to pay for it but never did.»
  - Sugiere el mismo patrón fuera de España.

### Robos

- **Una banda de heavy metal consolidada, asaltada en la AP-7 a la altura de Llinars del Vallès.** Ara, 8 de julio de 2026. Comprobada.
  - El camión de la banda fue asaltado de madrugada en un área de descanso, con el conductor presente. El artículo no menciona seguro.
  - Es una banda consolidada con camión, no una banda de este circuito.
- **Una banda de indie rock de gira por Francia.** MusicRadar, 1 de octubre de 2025. Comprobada.
  - Les robaron de noche, en la furgoneta, los instrumentos y todo el backline alquilado. «They used borrowed equipment to play the show in Tourcoing and last night’s gig in Paris.»
  - Sugiere que la red de favores responde incluso en el peor caso. Apoya H9.
- **Una banda española a la que robaron el equipo de gira.** Campaña de micromecenazgo de la propia banda, sin fecha. Solo fragmento.
  - Es el caso más cercano a este circuito de los encontrados, y la respuesta fue pedir ayuda a su comunidad.
- **La única cifra.** Guitar World, 31 de octubre de 2022. Comprobada. <https://www.guitarworld.com/news/1-in-4-musicians-have-instruments-stolen>
  - Una encuesta de la aseguradora británica Allianz Musical Insurance a 1.000 músicos del Reino Unido dice que el 24 % ha sufrido algún robo.
  - La publica quien vende el seguro, sin metodología, y no distingue furgonetas ni giras. No se puede trasladar a España ni a este circuito.
- **No se encontró ninguna cifra para España ni para Europa,** ni de organismos públicos ni de asociaciones.

### Seguros

- **Roams, comparador español que se financia recomendando productos.** Actualizado el 1 de diciembre de 2026. Comprobada. <https://roams.es/seguros/seguro-instrumentos-musicales/>
  - «la prima anual suele oscilar entre el 1% y el 3% del valor del instrumento»
  - La página no menciona el robo en un vehículo desatendido ni el equipo prestado a terceros.
- **Allianz Musical Insurance (Reino Unido), condiciones de mayo de 2024.** Solo fragmento. <https://allianz.co.uk/content/dam/onemarketing/azuk/allianzcouk/personal/ami/docs/music-protect-policy-wording-may-2024.pdf>
  - Según el fragmento, no cubre lo que se deja en un vehículo desatendido salvo que se contrate aparte.
- **No se abrieron las condiciones de ninguna aseguradora española.**

### Un intento previo

- **Sharingear (Dinamarca), plataforma de alquiler de equipo entre músicos.** Failory, sin fecha. Comprobada. <https://www.failory.com/cemetery/sharingear>
  - Abrió en 2014 y cerró a finales de 2015. Según el análisis de Failory, su CEO admitió que «he focused on a market that was too small». Es una fuente secundaria, no una cita directa del fundador.
  - Sugiere que alguien vio un problema parecido en Europa hace una década y que el tamaño del mercado es una advertencia. Va contra H15.

### Giras de referencia

David nombró tres ejemplos de lo que hace una banda activa de este circuito. Las fechas salen de los carteles y de la prensa.

| Gira | Conciertos | Fechas | Países | Fuente |
|---|---|---|---|---|
| Gira conjunta de dos bandas, 2015 | 13 | 27 de febrero a 11 de marzo | España, Francia, Bélgica y Países Bajos | Blog del autor del cartel, 6 de marzo de 2015 |
| Las mismas dos bandas, 2016 | 17 | 1 a 16 de abril | Los mismos y Alemania | Blog del autor del cartel, 1 de abril de 2016 |
| Gira conjunta de otras dos bandas, 2024 | 14 | 17 de marzo a 1 de abril | España, Francia, Alemania y República Checa | Revista musical digital, 20 de marzo de 2024 |
| Presentación de disco de una quinta banda, 2026 | 5 | 29 de marzo a 9 de mayo | España | Revista musical, 18 de marzo de 2026 |

- Los carteles recogen la ruta anunciada. No se comprobó que se tocaran todas las fechas, ni cómo viajaron las bandas, ni quién puso el backline.
- De la banda que presentaba disco no se encontró el listado de fechas posteriores. Solo consta un concierto más, el 11 de diciembre de 2026.
- Tres de los sitios que David nombró al describir el circuito aparecen en esas rutas.
- Sugiere que una gira de este circuito es un concierto casi cada noche durante unas dos semanas. Apoya la segunda parte de H10.

### Lo que no se encontró

- Ningún caso de pieza prometida que no llega, de incompatibilidad de impedancias ni de avería por transporte.
- Nada reciente en castellano: los dos hilos abiertos son de 2006 y 2011, y solo hablan bateristas.
- Reddit, TalkBass y Basschat no fueron accesibles para la búsqueda.

## Lo que esta discovery no sabe

- No se ha hablado con ningún batería, con ninguna banda que haya girado hace poco, con ningún promotor que no toque ni con ninguna sala.
- No hay ninguna cifra de lo que cuesta una fecha fuera: ni alquiler, ni combustible, ni peajes.
- No se sabe cuántos conciertos al año da una banda activa, ni con qué frecuencia un arreglo falla o un concierto sale degradado.
- No se sabe si en la ciudad de destino hay de verdad equipo equivalente fuera del cartel.
- No se preguntó si entre bandas se paga alguna vez por prestar backline.
- No existe ninguna cifra de mercado, y este documento no inventa ninguna.

## Rastro de la entrevista

En cada pregunta Fable hizo una apuesta para que David la aceptara o la corrigiera. La tabla muestra dónde acertó y dónde no.

| # | Pregunta | Apuesta de Fable | Qué dijo David |
|---|---|---|---|
| 1 | ¿Cargar el equipo es la causa, o lo que pagas por no fiarte de lo que habrá allí? | Falta certeza y un reparto justo del riesgo | Había equipo y buena voluntad. Lo que había no encajaba |
| 2 | ¿Cuándo supisteis que no encajaba, y alguien buscó fuera de la banda anfitriona? | Pocos días antes; nadie busca porque sería un favor sin vuelta | La semana anterior, con suerte. Nadie busca, pero porque «es cosa nuestra» |
| 3 | ¿Cómo se repartieron tus conciertos del último año? | Mayoría en casa; no más de 15 o 20 al año | Sin cifras. El arreglo ocurre siempre. La sala puso algo dos veces en su vida |
| 4 | ¿Cuántos conciertos diste en los últimos 12 meses? | Una cifra concreta | Dato personal, no se publica |
| 5 | Cuando prestas en tu ciudad, ¿qué te cuesta? | Porteo, atadura, desgaste y ajuste | Confirmó tres. Nunca le ha vuelto nada roto, y el desgaste es invisible |
| 6 | ¿Cuándo falló el arreglo el mismo día? | Casi nunca: el dolor es crónico | Sí en su caso. En su red sí hay sustos |
| 7 | Del caso de segunda mano que mejor conozcas, ¿cómo se resolvió? | La red de favores lo resuelve | Suele ser así, no siempre. Aclaró que «no hacer contactos» significa no hacer promoción |
| 8 | ¿Qué costes has vivido, cuáles has oído y cuáles no existen? | El único gasto grande es la furgoneta | Todo pesa contra 200 €. Los cambios duelen siempre. Averías y robos, solo oídos |
| 9 | ¿Qué duele en el cambio entre bandas? | La batería, por sus ajustes | La batería, pero porque se golpea y pesa montarla. El combo ajeno es el peor caso |
| 10 | ¿Es este el viaje del dolor, y estos los tres que destacan? | Equipo ajeno, transporte y noche fuera | Cambió el primero por las palizas de la ida y la vuelta |
| 11 | ¿El problema es de las bandas del circuito autogestionado? | Sí, y no de «músicos de todo tipo» | Sí, y llega más arriba: hasta quien tiene un estatus alto |
| 12 | ¿Puedes poner una persona real en cada perfil de probador? | Cuatro perfiles entre enero y marzo de 2027 | No hay tiempo para buscar a nadie más. Por ahora David es el único probador |
| 13 | ¿Es este el entendimiento compartido? | El resumen de este documento | «Es así» |

En la revisión del 6 de diciembre David añadió dos casos vividos que no habían salido en la entrevista: un fallo del mismo día, que matiza su respuesta a la pregunta 6, y la descarga nocturna del equipo. Están recogidos en el viaje del dolor y en H7, H8 y H16.
