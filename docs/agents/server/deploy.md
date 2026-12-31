# El despliegue

La web va en Vercel, la API en Render y la base de datos en Neon, todo en planes gratuitos. Lo decidió el plan, en «Dónde se despliega».

- **Cada fusión en `main` despliega,** con `.github/workflows/deploy.yml`, en este orden: aplica las migraciones, despliega la API y espera a que esté viva, construye la web, sube sus source maps a Sentry, sube la web y le da el dominio de producción. Después, las pruebas de extremo a extremo de `e2e/` despiertan la API a través de la web y abren la página pública y la pantalla de ejemplo, leen sin señal lo ya abierto y pulsan una hoja en la lista, sobre lo desplegado.
- **Ni Render ni Vercel despliegan por su cuenta al ver un push.** Lo apagan `render.yaml` y `apps/web/vercel.json`. Así la CI sabe qué versión está viva.
- **Las migraciones se aplican antes de desplegar la API.** Mientras se despliega, la versión anterior sigue sirviendo con la base de datos ya migrada.
- **La web se construye después de la API** porque, al construirla, Next.js pinta las páginas públicas pidiendo sus datos a la API.
- **La CLI de Vercel es una dependencia de desarrollo de la raíz,** fijada en el lockfile. El workflow la lanza con `pnpm exec vercel`.
- **La CLI lee el token de la variable `VERCEL_TOKEN`,** que solo tienen los pasos que hablan con Vercel. No va en la línea de órdenes.
- **La web se construye en un trabajo aparte, sin ningún secreto.** Construirla ejecuta las dependencias de la web, que en el mismo trabajo que el token podrían cambiar la CLI, añadir variables a los pasos siguientes o dejar un proceso que lo lea. Un trabajo con el token baja la configuración de Vercel y se la pasa; el de construir pasa la web construida a otro con el token, que la sube y le da el dominio.
- **Se construye con el adaptador de Vercel para Next.js,** que se pide con `NEXT_ENABLE_ADAPTER=1`. Sin él, `vercel build` prepara la web de la forma antigua, y al pulsar un enlace dentro de la web la pantalla siguiente no recibe los datos de su dirección: qué hoja, qué pieza o qué trato (#503). Abierta por su dirección, sí. Es un fallo de Next.js en esa forma antigua, sin arreglar el 27 de diciembre de 2026 en ninguna versión. No se ve en local ni en el guion de la demo, que no pasan por Vercel: lo vigila `e2e/tests/inner-links.test.ts`, tras cada despliegue.
- **La salida del adaptador no lleva dentro los ficheros de sus funciones:** apunta a los de `apps/web/.next` y a los de `node_modules`. Por eso `web-build` entrega también `.next`, sin su caché, y los de `node_modules` son los que `web-deploy` instala con el mismo lockfile. Apuntan además a ficheros del repositorio, como las tipografías de `apps/web/assets/`. La opción `--standalone` no cambia nada con el adaptador.
- **`web-deploy` abre el paquete en una carpeta vacía,** fuera del repositorio y de `node_modules`, y publica desde ella. El paquete sale del trabajo que ejecuta las dependencias de la web: abierto sobre el repositorio, podría cambiar la CLI que se ejecuta con el token. De él solo se sacan `.vercel/output` y `apps/web/.next`, así que una configuración de la CLI que viniera dentro se queda fuera. Después, la carpeta recibe los ficheros del commit y las dependencias del lockfile, sin ejecutar sus scripts. La CLI es la de la raíz del repositorio, y trabaja sobre la carpeta con `--cwd`.
- **El paquete sigue sin ser de fiar** (apuntado en el #137, antes de abrir el producto). La CLI lee ficheros por las rutas y los enlaces que trae dentro, así que un paquete malicioso puede hacer que suba ficheros que no son de la web, con el token entre ellos: de fuera de la carpeta, o de dentro, como las variables que `vercel pull` escribe en ella. La carpeta vacía solo impide que sustituya la CLI o cambie su configuración.
- **Los trabajos se pasan los ficheros como artefactos, empaquetados con `tar`,** que conserva los enlaces entre funciones de la salida. Los artefactos de un repositorio público los descarga cualquiera con cuenta en GitHub: duran un día, y a la configuración de Vercel se le quita antes su token OIDC, que la construcción no usa.
- **La web se sube sin el dominio de producción y después se le da con `vercel promote`.** Tras un Instant Rollback, Vercel deja de dárselo solo a los despliegues nuevos, y la prueba pasaría contra la versión anterior. El paso falla si `WEB_URL` no sirve lo que acaba de subir.
- **El registro del paso de las migraciones dice cuáles ha aplicado,** una línea `Running upgrade` por cada una. Si no hay ninguna, no sale ninguna.
- **Cada trabajo tiene un tiempo máximo:** 20 minutos el de la API, 10 cada uno de los cuatro de la web y 15 el de la prueba. Sin él, uno colgado duraría hasta 6 horas y retendría el grupo `deploy`, que no deja empezar otro despliegue.

## Los secretos

Ninguno está en el repositorio. Un agente no los lee ni los escribe: los pone David. Los de la CI están en el entorno `production` de Actions, que solo puede usar `main`: un workflow que corre en una PR no los ve.

| Nombre | Dónde vive | Para qué |
|---|---|---|
| `DATABASE_URL` | Render, en el grupo de variables `backline-api` | La conexión directa a Neon, sin pooling |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASSWORD` | Render, en el grupo `backline-api` | El correo que envía la API. Sin `SMTP_HOST` la API no arranca |
| `EMAIL_FROM` | Render, en el grupo `backline-api` | El remitente del correo. Sin ella, el envío falla |
| `WEB_URL` | Render, en el grupo `backline-api` | El dominio de la web, para los enlaces del correo. Sin ella apuntan a `http://localhost:3000`. No es secreta. Es `https://noroadie.com`, y si cambia se cambia también en la CI |
| `DEADLINE_NOTICE_SECRET` | Render, en el grupo `backline-api`, y los secretos del entorno `production` de Actions, para el flujo diario | Que solo ese flujo pueda pedir los avisos de «se busca» vencido. Sin ella, la ruta responde siempre 401 |
| `WEB_PROXY_SECRET` | Render, en el grupo `backline-api`, y Vercel, en las variables del entorno de producción, con el mismo valor en los dos | Que la API se fíe de la dirección de quien usa la web. Ver «El origen detrás del proxy» |
| `SENTRY_DSN` | Render, en el grupo `backline-api` | A qué proyecto de Sentry manda la API sus errores. Sin ella no envía nada. Ver «Los errores, en Sentry» |
| `NEXT_PUBLIC_SENTRY_DSN` | Vercel, en las variables del entorno de producción, de tipo Config y no Secret | A qué proyecto de Sentry manda la web sus errores, los del navegador y los del servidor. Sin ella no envía nada. No es secreta: va en el JavaScript de la web |
| `SENTRY_AUTH_TOKEN` | La CI, en los secretos del entorno `production` | Subir a Sentry los source maps al desplegar |
| `API_URL` | Vercel, en las variables del entorno de producción, de tipo Config y no Secret | Dónde está la API. No es secreta. Ver «Las variables de Vercel» |
| `DATABASE_URL` | La CI, en los secretos del entorno `production` | Aplicar las migraciones. Es la misma que la de Render: si cambia, se cambia en los dos sitios |
| `RENDER_API_KEY` | La CI, en los secretos del entorno `production` | Lanzar el despliegue de la API y esperarlo |
| `RENDER_SERVICE_ID` | La CI, en los secretos del entorno `production` | Qué servicio de Render se despliega. Empieza por `srv-` |
| `VERCEL_TOKEN` | La CI, en los secretos del entorno `production` | Desplegar la web. Caduca el 13 de marzo de 2027: ver «Cuando caduca el token de Vercel» |
| `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID` | La CI, en los secretos del entorno `production` | Qué proyecto de Vercel se despliega |
| `API_URL` | La CI, en las variables del entorno `production` | Dónde está la API, para el flujo diario de los avisos. No es secreta |
| `WEB_URL` | La CI, en las variables del entorno `production` | El dominio de producción de la web, contra el que corren las pruebas de extremo a extremo. El despliegue comprueba que sirve la web recién subida. No es secreta |

### Las variables de Vercel

**`API_URL` es de tipo Config, no Secret,** porque la web la necesita al construirse, y se construye en la CI con lo que baja `vercel pull`. La CLI no puede leer una variable Secret: escribe `[SENSITIVE]` en lugar de su valor, y la construcción falla. Pasó en el primer despliegue (run 49088907221). `API_URL` no es secreta, así que no pierde nada.

### Cuando caduca el token de Vercel

`VERCEL_TOKEN` se creó el 13 de diciembre de 2026 con 90 días de vida, y **caduca el 13 de marzo de 2027.** La clave de Render no caduca.

- **Qué falla:** el paso que baja la configuración de Vercel, con un error de autenticación. La API ya está desplegada y la web se queda en la versión anterior. `main` queda en rojo.
- **Cómo se renueva:** David crea un token nuevo en Vercel, en Account Settings, Tokens, con el alcance del equipo del proyecto y una caducidad. Lo pega en GitHub, en Settings, Environments, `production`, como valor de `VERCEL_TOKEN`, y borra el viejo en Vercel. Después vuelve a lanzar el workflow, si había fallado.
- **Al renovarlo,** esta guía se actualiza con la fecha nueva.

## Los avisos de «se busca» vencido

Los envía `POST /deadline-notices`, que hace además las otras dos cosas de la pasada diaria (ver «Las reglas», en `docs/agents/server.md`). La API no tiene tareas programadas: la llama una vez al día `.github/workflows/deadline-notices.yml`, a las 07:00 UTC, con `curl` y el secreto `DEADLINE_NOTICE_SECRET` en la cabecera `X-Deadline-Notice-Secret`. La dirección sale de `vars.API_URL`. Falla si la respuesta no es 2xx, redirecciones incluidas, y se niega a llamar a una dirección que no sea `https`. Verde significa que la API contestó, no que los correos salieran: si el correo falla, la API responde 200 con `noticed` a 0 y avisa en la siguiente llamada. Espera hasta cuatro minutos, porque la API, en el plan gratuito de Render, tarda hasta un minuto en despertar. Usa el entorno `production`, que solo puede usar `main`: no se puede probar desde una PR.

- **A mano:** pestaña Actions → «Deadline notices» → Run workflow, o `gh workflow run deadline-notices.yml`.
- **GitHub desactiva** los flujos programados de un repositorio sin actividad durante 60 días: se reactiva desde Actions.

## Cuánto se guarda la IP de quien pide un código

La IP se guarda en `sign_in_code.origin` y solo la lee el tope por origen, que mira la última hora.

- **La borra la pasada diaria,** `POST /deadline-notices`: deja vacío el `origin` de todo código pedido hace más de un día. El código y su enlace se quedan. Lo hace en una transacción propia, que se confirma antes de los avisos: un aviso que falle no deshace el borrado.
- **Se guarda, como mucho, unos dos días:** el plazo es de un día y la pasada es una al día, así que un código pedido justo después de una pasada conserva la IP hasta la siguiente en la que ya tenga más de un día.
- **Si la pasada no corre o falla,** la IP sigue ahí hasta la siguiente que salga bien.

## El origen detrás del proxy

El navegador llega a la API a través de la web, así que la API ve siempre la dirección del proxy. El tope por origen de pedir códigos necesita la de quien usa la web.

- **La web la manda en una cabecera,** `X-Web-Client-Ip`, junto con el secreto en `X-Web-Proxy-Secret`. Lo hace `apps/web/proxy.ts`, que reenvía `/api/…` a `API_URL`. La dirección la toma de `x-real-ip`, que escribe el proxy de Vercel.
- **La API solo se fía de esa cabecera si el secreto coincide** con su `WEB_PROXY_SECRET`. Si no, cuenta la dirección que ve. Lo hace `get_origin`, en `adapters/http/origin.py`.
- **Si falta el secreto en uno de los dos lados, o no coinciden,** nada se rompe, pero la API cuenta la dirección del proxy: el tope por origen pasa a ser de todo el producto.
- **David lo genera,** por ejemplo con `openssl rand -hex 32`, y lo pone en los dos sitios. Para cambiarlo, en los dos a la vez.
- **En local no hace falta.** Sin él, la API cuenta la dirección de la web.

La cookie de sesión lleva `Secure` cuando `SECURE_COOKIES` vale `true`, y no según cómo le llega la petición: detrás del proxy, a la API nunca le llega el https del navegador. La pone `apps/api/Dockerfile`, así que vale en todo despliegue. No es secreta. En local no está, porque la web va por http. Una prueba que la necesita la pide con `secure_cookies`, del `conftest.py`.

## Los errores, en Sentry

La organización es `eldav1d`, en la Unión Europea, con un proyecto para la web, `backline-web`, y otro para la API, `backline-api`. Solo errores: ni trazas ni grabaciones de sesión.

- **Cada evento lleva como versión el commit desplegado.** La API lo lee de `RENDER_GIT_COMMIT`, que pone Render, y la web de `GITHUB_SHA`, al construirse.
- **Un evento se construye con una lista de lo que puede salir,** no quitando lo que no: el tipo del error, por dónde pasó, la operación o la dirección sin su secreto y, en el navegador, por dónde se navegó y qué se pidió. **El mensaje del error no sale,** porque puede llevar un nombre y ningún filtro lo distingue. Lo hacen `apps/api/app/adapters/error_reports.py` y `apps/web/src/shared/errors/scrub-report.ts`.
- **El SDK del navegador se carga aparte,** tras cargar la página, para no pasar del tope de peso. Los errores de antes se guardan y se envían al cargarlo.
- **Los errores del navegador pasan por la web,** no van directos a Sentry (decidido por David el 27 de diciembre de 2026, en el #200): el navegador solo habla con el dominio de la web, Sentry no ve la IP de nadie y un bloqueador de anuncios no los para. El SDK los manda a `/errores`, con su opción `tunnel`, y `apps/web/app/errores/route.ts` los reenvía solo al proyecto del DSN de la web, sin las cabeceras de quien los envía: ni su IP ni sus cookies. No pasa por la API. Si la web entera se cae, el error del navegador no llega.
- **Los source maps no se publican.** En el despliegue, en cuanto Next.js compila el código, `apps/web/source-maps.ts` marca cada fichero y su mapa, los aparta a `sentry-maps/` y quita los mapas de lo publicado. Lo llama `apps/web/next.config.ts`, y no el script `build`, porque el adaptador recoge lo que se publica antes de que `next build` acabe. El trabajo `web-source-maps` los sube con `SENTRY_AUTH_TOKEN` antes de que la web reciba el dominio, desde una carpeta vacía aparte, donde no pueden tapar sus herramientas.
- **Si la subida falla, la web se despliega igual,** con sus pruebas, y `web-source-maps` queda en rojo, con `main`. Los errores de esa versión llegan a Sentry, pero no se leen con su código. Se arregla la causa y se vuelve a lanzar el workflow.

## Si falla

Si falla cualquier paso, o la prueba de después, `main` queda en rojo. No se fusiona nada más hasta que vuelva a verde, salvo el arreglo.

- **Si el fallo fue pasajero,** como un despertar de la API más lento de lo normal, basta con volver a lanzar el workflow desde Actions.
- **Para volver a la versión anterior,** David lo hace en los paneles, sin esperar a la CI:
  - **La web:** en Vercel, Deployments, el despliegue de producción anterior, Instant Rollback. En el plan gratuito solo se vuelve al inmediatamente anterior. Desde ese momento Vercel no da solo el dominio de producción a los despliegues nuevos. No hace falta promocionar el arreglo a mano: el workflow se lo da con `vercel promote`, y falla si no lo consigue. **Por eso la vuelta atrás no aguanta un despliegue:** hasta que se fusione el arreglo, no se relanza el workflow del despliegue roto ni se fusiona otra PR. Los dos despliegan `main`, que todavía trae la versión rota, y le dan el dominio de producción.
  - **La API:** en Render, Deploys, el despliegue anterior, Rollback. En el plan gratuito solo se vuelve a uno de los dos anteriores.
  - **Las migraciones no vuelven solas.** Si la versión rota traía una que la anterior no soporta, David la baja desde `apps/api/` en `main`, con la `DATABASE_URL` de Neon: `uv run alembic downgrade -1`.
  - **El service worker no se va solo.** Volver al despliegue anterior, o revertir la PR, lo deja instalado en los dispositivos que ya lo tienen, y sigue sirviendo lo que guardó. Para quitarlo de verdad hay que publicar un `sw.js` que se dé de baja a sí mismo.
- **Después, el arreglo:** una PR que lo corrige o que revierte la fusión con `git revert -m 1 <commit de la fusión>`. Al fusionarla se despliega de nuevo, y `main` vuelve a verde cuando pasa la prueba. Si la reversión quita una migración, se baja antes de fusionarla: si no, el paso de las migraciones falla, porque la base de datos está en una versión que el código ya no tiene.
