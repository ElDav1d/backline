# El servidor por dentro

Cómo está ordenado el código de la API y qué puede importar cada parte. El razonamiento está en `docs/adr/0005-sql-a-mano-sin-orm.md`, `docs/adr/0006-fastapi-y-no-django.md` y `docs/adr/0007-hexagonal-en-el-servidor-capas-en-la-web.md`.

## Las tres zonas

| Zona | Qué contiene | Qué puede importar |
|---|---|---|
| Dominio | Las reglas: los estados de un trato, los plazos y quién puede hacer qué. Funciones y datos sin efectos | Solo la biblioteca estándar de Python |
| Aplicación | Un caso de uso por operación | El dominio y los puertos |
| Adaptadores | De entrada, las rutas HTTP. De salida, los repositorios con su SQL, el correo y el reloj | Todo lo anterior |

Cada zona es una carpeta de `apps/api/app/`: `domain/`, `application/` y `adapters/`. Los puertos están en `application/ports.py`, y `main.py` monta la aplicación. Las migraciones van en `apps/api/migrations/versions/`.

La CI comprueba esta regla, con los contratos de `apps/api/.importlinter`. Si necesitas saltártela, el código está en la zona equivocada.

## Las reglas

- **Las rutas son síncronas.** Se declaran con `def`, y el controlador de PostgreSQL se usa en su modo síncrono.
- **Toda operación pasa por un caso de uso,** aunque sea un CRUD. Cada caso de uso hace lo mismo: comprueba el permiso, aplica la regla y guarda.
- **Ninguna ruta decide un permiso.** Lo decide el módulo de permisos del dominio, que es el que cumple la matriz de especificaciones.
- **Los puertos son tipos** que declaran lo que la aplicación necesita de fuera: los repositorios, el correo y el reloj. La aplicación no importa nunca un adaptador.
- **El SQL se escribe a mano, en los repositorios.** No hay ORM. Una consulta no sale de su repositorio.
- **Cada migración se escribe a mano y tiene su vuelta atrás.** La CI ensaya las dos.
- **Una columna nueva que puede llevar texto necesita su fila en la especificación de la página pública.** Sin ella, las especificaciones se ponen en rojo. Qué hacer entonces, en `docs/agents/specs.md`, «Cuando falta una fila».
- **La hora la da el reloj, que es un puerto.** Ninguna regla pregunta la hora al sistema. Así las pruebas la fijan.
- **La hora entra en el SQL como parámetro.** Ninguna consulta ni valor por defecto usa `now()`: la base de datos tiene su propio reloj, y las pruebas no lo fijan.
- **Lo que depende de una fecha se calcula al leer.** Un «se busca» vencido o un trato sin reconfirmar a tiempo no los cambia ninguna tarea programada: el estado sale de comparar sus fechas con el reloj.
  - **La excepción es `POST /deadline-notices`,** que avisa a quien organiza de cada «se busca» vencido sin trato. La llama una vez al día un flujo de GitHub Actions, con el secreto `DEADLINE_NOTICE_SECRET` en la cabecera `X-Deadline-Notice-Secret`; sin él responde 401. Lo marca con `wanted.deadline_noticed_at` para avisar una sola vez (también marca, sin enviar nada, el que tiene su trato cerrado, para no leerlo más), y si el correo no sale no lo marca y se avisa en la siguiente llamada. La misma llamada apunta en la tabla `fact` la cancelación de cada trato que nadie reconfirmó a tiempo, sin `who` y con la hora en que venció el plazo, una sola vez aunque la pasada se repita. El trato no cambia: su estado se sigue calculando al leer. Y borra la IP de los códigos viejos: ver «Cuánto se guarda la IP de quien pide un código».
- **La fecha y los horarios del concierto se guardan en la hora de la sala, no como un instante.** La zona la da `gig_time_zone`, y el dominio la recibe como parámetro.
- **El correo sale por su puerto.** En las pruebas no se envía nada.
- **La validación de lo que entra y sale por HTTP vive en el borde,** con los modelos del framework. El dominio usa tipos de la biblioteca estándar.
- **Cada error lleva un código estable.** Quien llama a la API decide con el código, nunca con el mensaje. El cuerpo de un error es ese código, como `{"code": "deal_reconfirmed"}`, más un campo opcional del mismo esquema cuando la persona necesita un dato para decidir, como `attempts_left` en `wrong_code`; el código va en `snake_case` y sin prefijos, y un código no se renombra. Un fallo de validación responde 422 con `{"code": "validation_failed"}`. Los errores que FastAPI genera solo salen con esta misma forma.
- **Una negativa guarda lo escrito antes.** Cada operación es una transacción. Si el caso de uso lanza `Refused`, la transacción se confirma en vez de deshacerse: lo que escribió antes de negarse se queda, como el intento fallido de un código. Un caso de uso que no deba guardar nada al negarse se niega antes de escribir. Cualquier otra excepción lo deshace todo. Lo hace `get_connection`, en `adapters/http/dependencies.py`.
- **El contrato OpenAPI guardado se regenera con su comando,** nunca a mano. Si dos ramas chocan en él, se rebasa y se regenera.
- **Cada respuesta lleva las acciones permitidas** a quien la pide. La web enseña u oculta botones con ese dato y no repite ninguna regla.
- **Los datos con dueño guardan de quién son.**

## Los nombres

El código va en inglés. Cada término del glosario tiene un solo nombre, que está en la sección «En el código» de `GLOSSARY.md`. No uses un sinónimo: la CI lo rechaza.

La CI lo mira en todo nombre que declara el código, y en el de cada fichero y carpeta. `request` y `response` conservan su sentido de HTTP solo en el adaptador HTTP y en las pruebas, y `contract`, el del contrato de la API, solo en `tools/`.

## Saltarse una regla

Una regla del lint o de los tipos se salta solo en una línea, con un comentario que nombra la regla y dice por qué, en otro comentario detrás. La CI rechaza el que no nombra la regla o no dice por qué.

```python
import fastapi  # noqa: F401  # la prueba necesita el módulo cargado
value: int = read()  # type: ignore[assignment]  # el tipo de la biblioteca está mal
```

## Lo que no se hace

- Un repositorio falso en memoria. Los casos de uso se prueban contra un PostgreSQL de verdad.
- Una clase por caso de uso, un contenedor de dependencias o un bus de comandos. Los casos de uso son funciones, y las dependencias las monta el framework.
- Un nombre, un teléfono o un correo en una respuesta pública, en un registro o en la tabla de eventos.
- Una regla de negocio dentro de una ruta o de un repositorio.

## Arrancarla en local

Con Docker en marcha, desde `apps/api/`:

```sh
docker compose up -d --wait
docker compose exec postgres createdb -U postgres backline   # solo la primera vez
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/backline
export MAIL_TO_LOG=true
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

- **En local el correo no se envía si se pide:** con `export MAIL_TO_LOG=true` el código y el enlace salen por el registro de Uvicorn, en la terminal donde corre la API. Sin esa variable y sin `SMTP_HOST`, el primer envío falla y dice qué falta; en el despliegue (`SECURE_COOKIES=true`) la API ni arranca, y la variable no vale: un código en el registro lo lee quien lo vea.
- **La API queda en `http://localhost:8000`.** La web la encuentra con `API_URL=http://localhost:8000 pnpm --filter web dev`, desde la raíz.
- **El servidor HTTP es Uvicorn,** declarado entre las dependencias de la API. En Render arranca igual, dentro de la imagen de `apps/api/Dockerfile`.

## Los conciertos de ejemplo

Los datos con los que se enseña el producto: tres fechas seguidas de una banda que viaja, con bandas, salas y personas inventadas, y «(ejemplo)» en el nombre de cada sala. La de Alicante es el punto de partida del guion de `docs/discovery/03-solucion.md`, «Demo»: su pantalla de bajo viaja y está lista para publicar el «se busca». La de Murcia está resuelta y la de Valencia tiene un «se busca» abierto.

Desde `apps/api/`, con `DATABASE_URL` apuntando a la base de datos:

```sh
uv run python -m tools.example_gigs load <correo de quien organiza>
uv run python -m tools.example_gigs remove
```

- **El correo es el de quien enseña la demo:** al identificarse con él, las tres fechas salen en su lista. Recibe también los avisos, así que tiene que ser suyo. No se escribe en el repositorio.
- **`load` borra los que hubiera y los carga de nuevo,** con las fechas a tres semanas o más. Se lanza antes de cada demo: deja todo en su punto de partida. Las direcciones de las hojas cambian, y las escribe al terminar.
- **Tras cargar, abre las hojas en el móvil de la demo antes de empezar.** Como sus direcciones son nuevas, el móvil vuelve a preguntar «¿Quién eres?». Una vez dicho, ese móvil ya no lo pregunta más en esa hoja.
- **`remove` borra también lo que se respondió y se acordó en ellos.** Los distingue porque el enlace de su hoja empieza por `ejemplo-`, y no toca ningún otro.
- **En producción los lanza David,** desde su máquina, con la `DATABASE_URL` de Neon, como la vuelta atrás de una migración. La imagen de Render no lleva `tools/`.
- **La página pública de un «se busca» borrado** puede verse una vez más: la web la tiene guardada y la renueva en segundo plano, pasados 15 minutos, cuando alguien la abre.

## El despliegue

La web va en Vercel, la API en Render y la base de datos en Neon, todo en planes gratuitos. Lo decidió el plan, en «Dónde se despliega».

- **Cada fusión en `main` despliega,** con `.github/workflows/deploy.yml`, en este orden: aplica las migraciones, despliega la API y espera a que esté viva, construye la web, la sube y le da el dominio de producción. Después, las pruebas de extremo a extremo de `e2e/` despiertan la API a través de la web y abren la página pública y la pantalla de ejemplo sobre lo desplegado.
- **Ni Render ni Vercel despliegan por su cuenta al ver un push.** Lo apagan `render.yaml` y `apps/web/vercel.json`. Así la CI sabe qué versión está viva.
- **Las migraciones se aplican antes de desplegar la API.** Mientras se despliega, la versión anterior sigue sirviendo con la base de datos ya migrada.
- **La web se construye después de la API** porque, al construirla, Next.js pinta las páginas públicas pidiendo sus datos a la API.
- **La CLI de Vercel es una dependencia de desarrollo de la raíz,** fijada en el lockfile. El workflow la lanza con `pnpm exec vercel`.
- **La CLI lee el token de la variable `VERCEL_TOKEN`,** que solo tienen los pasos que hablan con Vercel. No va en la línea de órdenes.
- **La web se construye en un trabajo aparte, sin ningún secreto.** Construirla ejecuta las dependencias de la web, que en el mismo trabajo que el token podrían cambiar la CLI, añadir variables a los pasos siguientes o dejar un proceso que lo lea. Un trabajo con el token baja la configuración de Vercel y se la pasa; el de construir pasa la web construida a otro con el token, que la sube y le da el dominio.
- **Se construye con `vercel build --standalone`,** para que la salida lleve dentro todos los ficheros de sus funciones y se pueda subir desde otra máquina. Sin él, la salida apunta a ficheros de `node_modules` que el otro trabajo no tiene.
- **Los trabajos se pasan los ficheros como artefactos, empaquetados con `tar`,** que conserva los enlaces entre funciones de la salida. Los artefactos de un repositorio público los descarga cualquiera con cuenta en GitHub: duran un día, y a la configuración de Vercel se le quita antes su token OIDC, que la construcción no usa.
- **La web se sube sin el dominio de producción y después se le da con `vercel promote`.** Tras un Instant Rollback, Vercel deja de dárselo solo a los despliegues nuevos, y la prueba pasaría contra la versión anterior. El paso falla si `WEB_URL` no sirve lo que acaba de subir.
- **El registro del paso de las migraciones dice cuáles ha aplicado,** una línea `Running upgrade` por cada una. Si no hay ninguna, no sale ninguna.
- **Cada trabajo tiene un tiempo máximo:** 20 minutos el de la API, 10 cada uno de los tres de la web y 15 el de la prueba. Sin él, uno colgado duraría hasta 6 horas y retendría el grupo `deploy`, que no deja empezar otro despliegue.

### Los secretos

Ninguno está en el repositorio. Un agente no los lee ni los escribe: los pone David. Los de la CI están en el entorno `production` de Actions, que solo puede usar `main`: un workflow que corre en una PR no los ve.

| Nombre | Dónde vive | Para qué |
|---|---|---|
| `DATABASE_URL` | Render, en el grupo de variables `backline-api` | La conexión directa a Neon, sin pooling |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASSWORD` | Render, en el grupo `backline-api` | El correo que envía la API. Sin `SMTP_HOST` la API no arranca |
| `EMAIL_FROM` | Render, en el grupo `backline-api` | El remitente del correo. Sin ella, el envío falla |
| `WEB_URL` | Render, en el grupo `backline-api` | El dominio de la web, para los enlaces del correo. Sin ella apuntan a `http://localhost:3000`. No es secreta. Es `https://noroadie.com`, y si cambia se cambia también en la CI |
| `DEADLINE_NOTICE_SECRET` | Render, en el grupo `backline-api`, y los secretos del entorno `production` de Actions, para el flujo diario | Que solo ese flujo pueda pedir los avisos de «se busca» vencido. Sin ella, la ruta responde siempre 401 |
| `WEB_PROXY_SECRET` | Render, en el grupo `backline-api`, y Vercel, en las variables del entorno de producción, con el mismo valor en los dos | Que la API se fíe de la dirección de quien usa la web. Ver «El origen detrás del proxy» |
| `API_URL` | Vercel, en las variables del entorno de producción, de tipo Config y no Secret | Dónde está la API. No es secreta. Ver «Las variables de Vercel» |
| `DATABASE_URL` | La CI, en los secretos del entorno `production` | Aplicar las migraciones. Es la misma que la de Render: si cambia, se cambia en los dos sitios |
| `RENDER_API_KEY` | La CI, en los secretos del entorno `production` | Lanzar el despliegue de la API y esperarlo |
| `RENDER_SERVICE_ID` | La CI, en los secretos del entorno `production` | Qué servicio de Render se despliega. Empieza por `srv-` |
| `VERCEL_TOKEN` | La CI, en los secretos del entorno `production` | Desplegar la web. Caduca el 13 de marzo de 2027: ver «Cuando caduca el token de Vercel» |
| `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID` | La CI, en los secretos del entorno `production` | Qué proyecto de Vercel se despliega |
| `API_URL` | La CI, en las variables del entorno `production` | Dónde está la API, para el flujo diario de los avisos. No es secreta |
| `WEB_URL` | La CI, en las variables del entorno `production` | El dominio de producción de la web, contra el que corren las pruebas de extremo a extremo. El despliegue comprueba que sirve la web recién subida. No es secreta |

#### Las variables de Vercel

**`API_URL` es de tipo Config, no Secret,** porque la web la necesita al construirse, y se construye en la CI con lo que baja `vercel pull`. La CLI no puede leer una variable Secret: escribe `[SENSITIVE]` en lugar de su valor, y la construcción falla. Pasó en el primer despliegue (run 49088907221). `API_URL` no es secreta, así que no pierde nada.

#### Cuando caduca el token de Vercel

`VERCEL_TOKEN` se creó el 13 de diciembre de 2026 con 90 días de vida, y **caduca el 13 de marzo de 2027.** La clave de Render no caduca.

- **Qué falla:** el paso que baja la configuración de Vercel, con un error de autenticación. La API ya está desplegada y la web se queda en la versión anterior. `main` queda en rojo.
- **Cómo se renueva:** David crea un token nuevo en Vercel, en Account Settings, Tokens, con el alcance del equipo del proyecto y una caducidad. Lo pega en GitHub, en Settings, Environments, `production`, como valor de `VERCEL_TOKEN`, y borra el viejo en Vercel. Después vuelve a lanzar el workflow, si había fallado.
- **Al renovarlo,** esta guía se actualiza con la fecha nueva.

### Los avisos de «se busca» vencido

Los envía `POST /deadline-notices`, que hace además las otras dos cosas de la pasada diaria (ver «Las reglas»). La API no tiene tareas programadas: la llama una vez al día `.github/workflows/deadline-notices.yml`, a las 07:00 UTC, con `curl` y el secreto `DEADLINE_NOTICE_SECRET` en la cabecera `X-Deadline-Notice-Secret`. La dirección sale de `vars.API_URL`. Falla si la respuesta no es 2xx, redirecciones incluidas, y se niega a llamar a una dirección que no sea `https`. Verde significa que la API contestó, no que los correos salieran: si el correo falla, la API responde 200 con `noticed` a 0 y avisa en la siguiente llamada. Espera hasta cuatro minutos, porque la API, en el plan gratuito de Render, tarda hasta un minuto en despertar. Usa el entorno `production`, que solo puede usar `main`: no se puede probar desde una PR.

- **A mano:** pestaña Actions → «Deadline notices» → Run workflow, o `gh workflow run deadline-notices.yml`.
- **GitHub desactiva** los flujos programados de un repositorio sin actividad durante 60 días: se reactiva desde Actions.

### Cuánto se guarda la IP de quien pide un código

La IP se guarda en `sign_in_code.origin` y solo la lee el tope por origen, que mira la última hora.

- **La borra la pasada diaria,** `POST /deadline-notices`: deja vacío el `origin` de todo código pedido hace más de un día. El código y su enlace se quedan. Lo hace en una transacción propia, que se confirma antes de los avisos: un aviso que falle no deshace el borrado.
- **Se guarda, como mucho, unos dos días:** el plazo es de un día y la pasada es una al día, así que un código pedido justo después de una pasada conserva la IP hasta la siguiente en la que ya tenga más de un día.
- **Si la pasada no corre o falla,** la IP sigue ahí hasta la siguiente que salga bien.

### El origen detrás del proxy

El navegador llega a la API a través de la web, así que la API ve siempre la dirección del proxy. El tope por origen de pedir códigos necesita la de quien usa la web.

- **La web la manda en una cabecera,** `X-Web-Client-Ip`, junto con el secreto en `X-Web-Proxy-Secret`. Lo hace `apps/web/proxy.ts`, que reenvía `/api/…` a `API_URL`. La dirección la toma de `x-real-ip`, que escribe el proxy de Vercel.
- **La API solo se fía de esa cabecera si el secreto coincide** con su `WEB_PROXY_SECRET`. Si no, cuenta la dirección que ve. Lo hace `get_origin`, en `adapters/http/origin.py`.
- **Si falta el secreto en uno de los dos lados, o no coinciden,** nada se rompe, pero la API cuenta la dirección del proxy: el tope por origen pasa a ser de todo el producto.
- **David lo genera,** por ejemplo con `openssl rand -hex 32`, y lo pone en los dos sitios. Para cambiarlo, en los dos a la vez.
- **En local no hace falta.** Sin él, la API cuenta la dirección de la web.

La cookie de sesión lleva `Secure` cuando `SECURE_COOKIES` vale `true`, y no según cómo le llega la petición: detrás del proxy, a la API nunca le llega el https del navegador. La pone `apps/api/Dockerfile`, así que vale en todo despliegue. No es secreta. En local no está, porque la web va por http. Una prueba que la necesita la pide con `secure_cookies`, del `conftest.py`.

### Si falla

Si falla cualquier paso, o la prueba de después, `main` queda en rojo. No se fusiona nada más hasta que vuelva a verde, salvo el arreglo.

- **Si el fallo fue pasajero,** como un despertar de la API más lento de lo normal, basta con volver a lanzar el workflow desde Actions.
- **Para volver a la versión anterior,** David lo hace en los paneles, sin esperar a la CI:
  - **La web:** en Vercel, Deployments, el despliegue de producción anterior, Instant Rollback. En el plan gratuito solo se vuelve al inmediatamente anterior. Desde ese momento Vercel no da solo el dominio de producción a los despliegues nuevos. No hace falta promocionar el arreglo a mano: el workflow se lo da con `vercel promote`, y falla si no lo consigue. **Por eso la vuelta atrás no aguanta un despliegue:** hasta que se fusione el arreglo, no se relanza el workflow del despliegue roto ni se fusiona otra PR. Los dos despliegan `main`, que todavía trae la versión rota, y le dan el dominio de producción.
  - **La API:** en Render, Deploys, el despliegue anterior, Rollback. En el plan gratuito solo se vuelve a uno de los dos anteriores.
  - **Las migraciones no vuelven solas.** Si la versión rota traía una que la anterior no soporta, David la baja desde `apps/api/` en `main`, con la `DATABASE_URL` de Neon: `uv run alembic downgrade -1`.
  - **El service worker no se va solo.** Volver al despliegue anterior, o revertir la PR, lo deja instalado en los dispositivos que ya lo tienen, y sigue sirviendo lo que guardó. Para quitarlo de verdad hay que publicar un `sw.js` que se dé de baja a sí mismo.
- **Después, el arreglo:** una PR que lo corrige o que revierte la fusión con `git revert -m 1 <commit de la fusión>`. Al fusionarla se despliega de nuevo, y `main` vuelve a verde cuando pasa la prueba. Si la reversión quita una migración, se baja antes de fusionarla: si no, el paso de las migraciones falla, porque la base de datos está en una versión que el código ya no tiene.

## Si algo no encaja

Si un ticket parece pedir algo que contradice esta guía o un ADR, no lo resuelvas por tu cuenta. Déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
