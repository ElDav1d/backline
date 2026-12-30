# Leer sin cobertura

Cómo se lee sin señal lo ya abierto, qué está comprobado y qué no. El porqué está en `docs/discovery/05-plan.md`, «Leer sin cobertura con Next.js». Lee esta guía antes de tocar `apps/web/src/shared/offline/`, `apps/web/serwist.config.ts` o una pantalla que se tenga que leer sin señal.

## Qué se quiere y cómo se hace

- **Qué hay que conseguir.** Es el criterio 7 de `03-solucion.md`: abrir la aplicación sin señal y seguir leyendo la hoja, la lista de carga y el trato que ya se habían abierto.
- **Cómo se hace.** Con un service worker: un programa que el navegador guarda y que, cuando no hay red, responde con las copias que guardó. Tiene que guardar dos cosas: la página y los datos.
- **Por qué es más delicado con Next.js.** En una aplicación que vive entera en el navegador, la página son siempre los mismos ficheros y se guardan todos de una vez. En Next.js cada dirección la produce el servidor, así que solo se puede guardar lo que se ha visitado, y hay que guardarlo con las reglas correctas.
- **Qué está comprobado.** La guía de Next.js dice que, sin service worker, recargar sin conexión falla, y remite a una librería de terceros, Serwist. Las versiones son compatibles según el registro.

## Lo que dio la prueba temprana

S5, #43, el 14 de diciembre. Serwist 9.6 sobre Next.js 16.5, con Turbopack y Cache Components. Las pantallas son las dos de ejemplo, la página pública y la pantalla con sesión, con un enlace de una a otra. Cada caso empieza con un navegador que nunca abrió la web, como quien abre el enlace de un correo.

### Dónde se probó

- **Sobre una compilación de producción en local,** con `next build` y `next start`, en Chromium con Playwright. Antes de cada lectura se corta la red y se vacía la caché propia del navegador. Sin vaciarla, el navegador sirve por su cuenta ficheros que el service worker ya no tiene, y el caso 3 parecía funcionar por suerte.
- **Con un control.** Sin red, una dirección que nunca se abrió falla, y una llamada a la API también. Si la prueba no cortara de verdad la red, el control pasaría.
- **Sobre lo desplegado, solo el punto de partida.** Sin service worker, recargar sin red falla, como dice la guía de Next.js.
- **Lo que falta sobre lo desplegado.** Un agente no puede desplegar. Los casos 1 y 2 quedan como pruebas de extremo a extremo, `e2e/tests/offline-reading.test.ts`, y corren sobre lo desplegado al fusionar la PR. El 3 necesita dos despliegues seguidos con el mismo navegador: lo comprobó David el 15 de diciembre, en Safari 18.4 de macOS con un iPhone emulado, sobre producción, y funciona.

### Caso a caso

| Caso | Serwist tal cual | Con los dos ajustes |
|---|---|---|
| 1. Recargar sin señal una pantalla ya abierta | Falla si la pantalla solo se abrió una vez. La primera visita llega antes de que el service worker esté instalado y no se guarda. A partir de la segunda, funciona | Funciona, también tras la primera visita |
| 2. Pasar de una pantalla ya abierta a otra | Funciona entre pantallas abiertas con el service worker ya instalado, por el enlace y por la barra de direcciones. Falla hacia la pantalla de la primera visita | Funciona en los dos sentidos, por el enlace y por la barra de direcciones |
| 3. Abrir lo guardado después de un despliegue nuevo | Si no hubo señal desde el despliegue, funciona: sigue mandando el service worker anterior. Si la hubo y se abrió otra pantalla, el service worker nuevo borra los ficheros del despliegue anterior, y la pantalla guardada antes ya no se pinta | Funciona en los dos casos, también en una pestaña abierta desde antes del despliegue. Para el producto entero, ver «Los topes de lo guardado» |
| 4. El navegador de un iPhone | Sin probar | Sin probar, y sin fecha: no hay iPhone (pregunta 214 del plan). La emulación de Safari en macOS no lo sustituye. Es condición para abrir el producto a desconocidos (#137). Los pasos, en `docs/discovery/05-plan.md`, «Lo que dio la prueba temprana» |

Una pantalla que nunca se abrió, pero a la que lleva un enlace de una abierta, se pinta sin sus datos: Next.js la había pedido por adelantado, y la caché de datos no tiene nada suyo.

### Los ajustes

- **Guardar la primera visita.** Si una página se cargó sin pasar por el service worker, le pide que guarde la página y los ficheros que cargó. Está en `apps/web/src/shared/offline/OfflineReading.tsx`.
- **No guardar nada de antemano.** Serwist guarda de antemano todos los ficheros de cada despliegue y, al llegar el siguiente, borra los del anterior. Sin eso, cada fichero se guarda al usarse y se queda hasta que caduca o hasta que lo expulsa el tope, sea del despliegue que sea. Está en `apps/web/serwist.config.ts`.
- **Guardar también el resto de la primera página.** Una página cuya dirección lleva un dato, como la de una hoja, llega sin él, y Next.js lo pide después a la misma dirección con `_rsc`. En la primera visita esa petición tampoco pasa por el service worker, y sin ella la página se queda en blanco sin señal. El mismo ajuste le pide que la guarde con las cabeceras con que la pidió Next.js. Añadido en O1 (#76).
- **Un coste de lo que trae Serwist: `cacheOnNavigation`, activo.** Tras cada paso de pantalla dentro de la web, vuelve a descargar la página entera en segundo plano, para guardarla. Es una petición más por paso y, en las pantallas que se generan en cada visita, una ejecución más en Vercel.

### Otros hallazgos

- **La integración de Serwist para Turbopack no sirve con Cache Components.** Sirve el service worker desde una ruta que exporta opciones que Cache Components rechaza, y sin ellas Next.js monta el service worker en cada petición. Se usa su modo configurador, que lo genera después de `next build`, en `public/sw.js`.
- **Lo que responde la API no lo guarda el service worker.** Los datos viven solo en la caché de datos, como dice `docs/agents/web.md`. Serwist, por defecto, los guardaba también.
- **Sin comprobar en Vercel** que su compilación recoge el `public/sw.js` que se escribe después de `next build`, ni que el proyecto usa el script `build` del `package.json`. Si no, las pruebas de extremo a extremo fallan tras el despliegue.

## Lo que decide O1 (#76)

Las reglas de lo guardado son propias, en `apps/web/src/shared/offline/service-worker.ts`: ya no se usan las que trae Serwist. Todo se midió como la prueba temprana, sobre una compilación de producción en local, en Chromium con Playwright, cortando la red y vaciando la caché propia del navegador antes de cada lectura, con el control de que una dirección nunca abierta y la API fallan. La API era un sustituto que devuelve una hoja.

### Qué se guarda

- **La hoja, su vista del día y su lista de carga se guardan.** Antes no: su dirección es el enlace de la hoja, y se tomaba por secreta. El enlace ya está en el dispositivo, en la caché de datos y en quién dijo ser cada uno. Sigue sin guardarse lo que lleva un secreto de verdad: el enlace del correo y lo que lleva un código.
- **La caché de datos guarda también una lectura que falló,** con los datos que tenía. Antes, la primera lectura que fallaba con señal a medias borraba la hoja guardada, y la pantalla siguiente ya no tenía nada que enseñar.
- **La caché de datos arranca sabiendo si hay señal.** Una página abierta sin señal no oye que se va, y sin esto intentaba leer, y fallaba, durante unos 7 segundos antes de decir «Sin conexión».
- **El primer intento se hace siempre** (`networkMode: 'offlineFirst'`), y solo uno que falla espera a la señal: un navegador puede decir que no hay red cuando la hay. Sin red de verdad, el aviso sale igual enseguida.
- **Lo guardado en el dispositivo lleva una versión,** `DATA_VERSION` en `apps/web/src/shared/data-cache/data-cache-key.ts`. Se sube a mano cuando cambia la forma de lo que contesta la API, y entonces el dispositivo descarta lo que guardó: una pantalla que pinta datos con la forma vieja puede fallar. No se sube en cada despliegue: lo guardado tiene que leerse después de uno.

### Los topes de lo guardado

| Qué | Tope | Lo medido |
|---|---|---|
| Ficheros de código | 256 | Cada pantalla carga 9, casi todos compartidos. Con la hoja, el día, la lista, «¿Quién eres?» y crear una hoja abiertos se guardan 11 a 13, unos 650 a 760 kB |
| Ficheros de estilos | 64 | 2 por despliegue, 40 kB |
| Páginas | 128 | Cada dirección abierta guarda dos: la página y el resto que pide Next.js. Unos 5 kB cada una |
| Otros ficheros, como las fuentes | 32 | 2 a 3, que no cambian de un despliegue a otro |

- **Por qué esos números.** Si un despliegue cambia todos los ficheros, cada uno en que se abre algo con señal guarda unos 13 de código nuevos. Con 256 caben los de unos 20 despliegues así antes de expulsar los de una hoja abierta antes y no vuelta a abrir. Con los 64 que traía Serwist, unos 5. Lo más que ocupa es unos 15 MB.
- **Se expulsa el usado hace más tiempo,** no el guardado hace más tiempo: una hoja que se vuelve a leer conserva sus ficheros.
- **Si el navegador se queda sin sitio, borra lo guardado** antes de fallar.

### La caducidad

- **Lo guardado dura 30 días desde su último uso:** las páginas, sus ficheros y los datos de cada pantalla. Antes, 24 horas: una hoja abierta dos días antes del concierto no se leía sin señal. Un concierto se prepara con semanas, y la hoja se abre cuando llega el enlace.
- **Está en `apps/web/src/shared/data-cache/saved-for.ts`,** y lo leen el service worker y la caché de datos.
- **Una consulta se queda en memoria mientras la página está abierta.** 30 días no caben en un temporizador del navegador, que con más de unos 24 días salta al momento y habría tirado la consulta antes de guardarla. Al guardar se dejan fuera los datos leídos hace más de 30 días.
- **Safari borra lo guardado por una web tras 7 días sin visitarla,** salvo si está instalada en la pantalla de inicio. Sin probar en un iPhone.

### Qué se borra y cuándo

Hecho en el #558, con las decisiones de su comentario.

| Cuándo | Qué se borra | Qué se queda |
|---|---|---|
| Se cierra la sesión, desde «Tus conciertos» o desde la página del trato | Los datos de las pantallas, quién dijo ser en cada hoja, el formulario a medias de una hoja, la dirección a la que se iba a volver, las copias de las páginas y la lista de sus direcciones | Ver «Lo que queda tras cerrar la sesión», más abajo |
| Alguien se identifica, con el código, con el enlace o con el del correo «Te han elegido» | Los datos de las pantallas y quién dijo ser en cada hoja: el dispositivo no sabe de quién eran | El formulario a medias, la dirección a la que se vuelve y las copias de las páginas, que no llevan datos |
| Alguien pide su correo para identificarse sin venir de ninguna pantalla | El formulario a medias de una hoja y la dirección a la que se iba a volver: los dejó otra persona, o un intento abandonado | Lo demás. Quien viene de una pantalla, como «Añadir un concierto», conserva las dos cosas, también si pide otro enlace porque el suyo caducó |
| La API niega una lectura, con un 401 o un 403 | Los datos de esa lectura, en la pantalla y en el dispositivo | Lo demás |

- **Sin señal, o si la API no la cierra, la sesión sigue abierta y no se borra nada.**
- **Los borrados los hace `apps/web/src/shared/offline/forget-saved.ts`.** Una clave nueva de `localStorage` que lleve algo de una persona se añade ahí, y su nombre, a `data-cache-key.ts`.
- **Lo que queda tras cerrar la sesión:** los ficheros de código de la web, con sus direcciones, y dos horas, cuándo se cerró una sesión y cuándo se identificó alguien, sin decir quién. El historial del navegador también queda: la web no puede borrarlo, y enseña las direcciones que se abrieron.
- **Las direcciones de lo guardado las apunta Serwist** en una base de datos del navegador, `serwist-expiration`, y entre ellas está el enlace de cada hoja, que basta para leerla. Se vacía, no se borra: el service worker la tiene abierta y borrarla esperaría a que la suelte. Está en `apps/web/src/shared/offline/saved-addresses.ts`. Si una versión nueva de Serwist le cambia el nombre, deja de vaciarse y nada avisa.
- **Con esas dos horas** se enteran las demás pestañas y las páginas que el navegador guarda enteras para el botón de atrás. Están en `apps/web/src/shared/data-cache/session-changes.ts`.
- **Al identificarse alguien, las pestañas abiertas olvidan también quién dijo ser cada uno,** y la hoja vuelve a preguntarlo. Una pantalla que guarde en memoria algo de quien la usa llama a `useWhenIdentified`, de `apps/web/src/shared/data-cache/useWhenIdentified.ts`.
- **Al cerrarse la sesión, cada pestaña del producto se vacía y carga entera la pantalla de identificarse,** también la que tiene a medias «Añadir un concierto». Cargar otra página es lo que vacía la memoria, con las pantallas que Next.js guarda ocultas. Una pestaña que solo ha abierto páginas públicas no se mueve.
- **Lo leído antes de una de esas dos horas no se vuelve a escribir en el dispositivo,** aunque una pestaña lo tenga todavía en memoria. Se decide al escribir, en `DataCacheProvider.tsx`.
- **La lectura negada se trata en la caché de datos, no en cada pantalla.** Una lectura nueva llama a `throwIfRefused`, de `apps/web/src/shared/identify/not-signed-in.ts`, antes de mirar si la respuesta fue bien.
- **Mientras la API contesta, la copia guardada se pinta,** como en cualquier lectura: hasta que contesta no se sabe que la niega.
- **Lo que no evita nada de esto:** un dispositivo que se deja con la sesión abierta y sin señal enseña lo guardado, hasta que caduca.

### El tiempo máximo de espera

- **Solo las pantallas que dicen de cuándo son sus datos** (la hoja, su día, su lista de carga y la página del trato, en `apps/web/src/shared/offline/dated-screens.ts`) esperan poco y guardan 30 días. Cualquier otra página, como la pública de un «se busca», lleva sus datos dentro sin decir de cuándo son: espera a la red sin límite, y su copia solo sirve sin red y dura 24 horas, como traía Serwist.
- **Una de esas pantallas espera a la red 2 segundos;** después se enseña la guardada. La red sigue y, si contesta, renueva la copia. Una página nunca guardada sigue esperando a la red.
- **Medido con una red que conecta y no contesta:** la hoja guardada aparece a los 4,3 segundos, porque se espera dos veces, a la página y al resto que pide Next.js. Con 3 segundos, a los 6,3. Sin tiempo máximo no aparece nunca. Mientras tanto la lectura de los datos sigue esperando, así que el aviso dice «Actualizado…», con la hora de lo guardado.
- **La prueba que lo simula** está en `e2e/tests/offline-reading.test.ts`, sobre la dirección de una hoja: un proxy en la propia prueba que, a la orden, acepta las conexiones y no contesta. Sin el tiempo máximo, falla.
- **Otra prueba de ese fichero abre una hoja una sola vez y la vuelve a pintar sin señal.** Es la que falla si Next.js cambia las cabeceras con que pide el resto de la página, que `OfflineReading.tsx` imita. Abre una dirección nueva cada vez: una ya abierta puede llegar entera de la caché de Vercel, sin pedir el resto (#513). No necesita una hoja que exista: la pantalla se pinta igual y dice que no la ha podido cargar.

### Lo comprobado, caso a caso

| Caso | Resultado |
|---|---|
| Recargar sin señal la hoja, el día y la lista de carga, abiertos una sola vez | Funciona, con «Sin conexión» y la hora de lo guardado |
| Recargar sin señal el trato, abierto una sola vez | En un móvil Android funciona, sin haber contado cuántas veces se abrió antes: ver la fila de los dos móviles. Lo mide `e2e/tests/offline-reading.test.ts` con `/tratos/1?identificado` sin sesión, que pinta «No se ha podido cargar», y corre tras el despliegue. El camino de quien llega desde el correo, que acepta y recarga sin señal, se midió a mano sobre una compilación de producción en local con una API sustituta, y se pinta. Ninguna e2e lo recorre: lo cubre `OfflineReading.test.tsx`, sin navegador |
| Pasar sin señal de la hoja al día y a la lista por sus enlaces, y volver a la hoja por la barra de direcciones | Funciona |
| La lista de carga sin señal y sin nada guardado | Dice que no se ha podido cargar. Antes se quedaba en «Abriendo la hoja» |
| En dos móviles Android con Chrome, sobre producción, en modo avión y tras cerrar el navegador: la hoja, la lista de carga y el trato, y de la hoja a la lista por su enlace | Funciona, con la hora de lo guardado. Lo probó David el 27 de diciembre (#77) |
| Leer el día guardado en un despliegue después de otro que cambia la web y el service worker, habiendo abierto otras pantallas con señal | Funciona |
| En dos móviles Android con Chrome, sobre producción: la hoja, la lista de carga y el trato, tras un despliegue nuevo. En uno, sin haber tenido señal desde entonces; en el otro, tras abrir con señal solo «Tus conciertos» | Funciona, con la hora de antes del despliegue. Lo probó David el 27 de diciembre (#77) |
| Instalarla | Chromium no da ningún error de instalación. El manifiesto abarca toda la web (`scope: '/'`): instalada desde el día, volver a la hoja no se sale de ella. Sus iconos, en `contract-photo/app-icons/app-icons.md` |

- **Sin conexión de verdad, «Sin conexión» sale al momento.** Playwright deja al navegador creyendo que hay red tras recargar con la red cortada, y entonces sale cuando la lectura falla, a los 7 segundos.
- **La salida no hace falta:** con los ajustes de arriba se cumplen los casos sin ella.

## La salida, si lo desplegado o el iPhone fallan

- **Se genera al compilar, sin datos, y es lo único que el service worker guarda de antemano,** con sus ficheros. Lo guardado de antemano se renueva entero al instalarse cada despliegue, con señal, así que no se queda a medias.
- **Cuando una dirección no se puede abrir sin red, el service worker responde con esa página,** en la dirección que se pidió.
- **La página lee la caché de datos guardada en el dispositivo** y enseña la hoja, la lista de carga y el trato de esa dirección, con la hora de la última actualización. Usa las mismas vistas que las pantallas con sesión.
- **No depende de haber guardado cada dirección visitada ni sus ficheros.** Lo que cuesta: una página más que construir y probar, y que sin señal se vea esa página y no la pantalla que se abrió.
