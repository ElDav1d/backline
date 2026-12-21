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
| 3. Abrir lo guardado después de un despliegue nuevo | Si no hubo señal desde el despliegue, funciona: sigue mandando el service worker anterior. Si la hubo y se abrió otra pantalla, el service worker nuevo borra los ficheros del despliegue anterior, y la pantalla guardada antes ya no se pinta | Funciona en los dos casos, también en una pestaña abierta desde antes del despliegue. Vale para las dos pantallas de ejemplo, no para el producto entero: ver los topes, en «Los dos ajustes» |
| 4. El navegador de un iPhone | Sin probar | Sin probar, y sin fecha: no hay iPhone (pregunta 214 del plan). La emulación de Safari en macOS no lo sustituye. Es condición para abrir el producto a desconocidos (#137). Los pasos, en `docs/discovery/05-plan.md`, «Lo que dio la prueba temprana» |

Una pantalla que nunca se abrió, pero a la que lleva un enlace de una abierta, se pinta sin sus datos: Next.js la había pedido por adelantado, y la caché de datos no tiene nada suyo.

### Los dos ajustes

- **Guardar la primera visita.** Si una página se cargó sin pasar por el service worker, le pide que guarde la página y los ficheros que cargó. Está en `apps/web/src/shared/offline/OfflineReading.tsx`.
- **No guardar nada de antemano.** Serwist guarda de antemano todos los ficheros de cada despliegue y, al llegar el siguiente, borra los del anterior. Sin eso, cada fichero se guarda al usarse y se queda hasta que caduca o hasta que lo expulsa el tope, sea del despliegue que sea. Está en `apps/web/serwist.config.ts`.
- **Los topes de lo guardado.** Serwist guarda como mucho 64 ficheros de código, 32 de estilos y 32 páginas, y al pasarse expulsa los más antiguos. Con el producto entero y un despliegue en cada fusión, los ficheros de una hoja abierta antes acaban expulsados por los de los despliegues nuevos, y esa hoja ya no se pinta sin señal. Por eso el resultado del caso 3 vale para las dos pantallas de ejemplo, no para el producto entero. Lo decide O1 (#76).
- **Un coste de lo que trae Serwist: `cacheOnNavigation`, activo.** Tras cada paso de pantalla dentro de la web, vuelve a descargar la página entera en segundo plano, para guardarla. Es una petición más por paso y, en las pantallas que se generan en cada visita, una ejecución más en Vercel.

### Otros hallazgos

- **La integración de Serwist para Turbopack no sirve con Cache Components.** Sirve el service worker desde una ruta que exporta opciones que Cache Components rechaza, y sin ellas Next.js monta el service worker en cada petición. Se usa su modo configurador, que lo genera después de `next build`, en `public/sw.js`.
- **Lo guardado caduca a las 24 horas.** Es lo que trae Serwist para las páginas y los ficheros, y la caché de datos de la web guarda lo mismo. Una hoja abierta dos días antes del concierto, y no vuelta a abrir, no se leería sin señal. Sin comprobar con el reloj: leído de la configuración. Lo decide O1 (#76).
- **Solo se probó la red cortada en seco.** Con una red que conecta pero no contesta, como un sótano con una raya, la página guardada no aparece en 45 segundos: Serwist espera a la red sin límite antes de tirar de lo guardado. Medido en la revisión externa, en Chromium. Es un riesgo para O1 (#76), y la salida es un tiempo máximo de espera para las páginas, `networkTimeoutSeconds`, después del cual se tira de lo guardado.
- **Lo que responde la API no lo guarda el service worker.** Los datos viven solo en la caché de datos, como dice `docs/agents/web.md`. Serwist, por defecto, los guardaba también.
- **Sin comprobar en Vercel** que su compilación recoge el `public/sw.js` que se escribe después de `next build`, ni que el proyecto usa el script `build` del `package.json`. Si no, las pruebas de extremo a extremo fallan tras el despliegue.

## La salida, si lo desplegado o el iPhone fallan

- **Se genera al compilar, sin datos, y es lo único que el service worker guarda de antemano,** con sus ficheros. Lo guardado de antemano se renueva entero al instalarse cada despliegue, con señal, así que no se queda a medias.
- **Cuando una dirección no se puede abrir sin red, el service worker responde con esa página,** en la dirección que se pidió.
- **La página lee la caché de datos guardada en el dispositivo** y enseña la hoja, la lista de carga y el trato de esa dirección, con la hora de la última actualización. Usa las mismas vistas que las pantallas con sesión.
- **No depende de haber guardado cada dirección visitada ni sus ficheros.** Lo que cuesta: una página más que construir y probar, y que sin señal se vea esa página y no la pantalla que se abrió.
