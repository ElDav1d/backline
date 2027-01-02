# El servidor por dentro

Cómo está ordenado el código de la API y qué puede importar cada parte. El razonamiento está en `docs/adr/0005-sql-a-mano-sin-orm.md`, `docs/adr/0006-fastapi-y-no-django.md` y `docs/adr/0007-hexagonal-en-el-servidor-capas-en-la-web.md`.

| Si vas a tocar | Abre |
|---|---|
| El código de la API, arrancarla en local, los conciertos de ejemplo o borrar lo de una persona | Esta página |
| El despliegue, los secretos, los avisos de «se busca» vencido, la IP de quien pide un código, el proxy de la web o una avería de lo desplegado | `docs/agents/server/deploy.md` |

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
  - **La excepción es `POST /deadline-notices`,** que avisa a quien organiza de cada «se busca» vencido sin trato. La llama una vez al día un flujo de GitHub Actions, con el secreto `DEADLINE_NOTICE_SECRET` en la cabecera `X-Deadline-Notice-Secret`; sin él responde 401. Lo marca con `wanted.deadline_noticed_at` para avisar una sola vez (también marca, sin enviar nada, el que tiene su trato cerrado, para no leerlo más), y si el correo no sale no lo marca y se avisa en la siguiente llamada. La misma llamada apunta en la tabla `fact` la cancelación de cada trato que nadie reconfirmó a tiempo, sin `who` y con la hora en que venció el plazo, una sola vez aunque la pasada se repita. El trato no cambia: su estado se sigue calculando al leer. Y borra la IP de los códigos viejos: ver «Cuánto se guarda la IP de quien pide un código», en `docs/agents/server/deploy.md`.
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

## Borrar lo de una persona o una hoja

Para cuando alguien pide que se borre lo suyo: hay un mes como máximo para contestar. No hay pantalla ni ruta. Desde `apps/api/`, con `DATABASE_URL` apuntando a la base de datos:

```sh
uv run python -m tools.erase email <correo de quien lo pide>
uv run python -m tools.erase gig-sheet <lo que va detrás de /hojas/ en su dirección>
```

- **Contra producción lo lanza David,** desde su máquina, con la `DATABASE_URL` de Neon. Para que la cadena no quede en el historial de la terminal:

  ```sh
  read -rs DATABASE_URL && export DATABASE_URL   # pegar la cadena de Neon y Enter
  uv run python -m tools.erase email <correo>
  unset DATABASE_URL
  ```

- **Primero dice qué va a borrar y cuánto,** con el día y la sala de cada hoja. Solo borra si se escribe `borrar`. No hay vuelta atrás desde el producto.
- **Con un correo** borra sus sesiones, sus códigos, las hojas que organiza y sus respuestas. En los tratos de las hojas de otra persona en los que alquila, quedan la pieza pedida y el precio, sin su nombre, su teléfono ni su correo, y sin lo que cada parte escribió sobre la otra. Un trato que no había aceptado deja de valer, y quien organiza puede elegir otra respuesta.
- **Avisa tú a quien organiza** si el concierto de alguno de esos tratos no ha pasado: el producto no le manda nada. Si no lo había aceptado, tiene que elegir otra respuesta. Si estaba cerrado, la pieza sigue saliendo como cubierta y no hay a quién llamar: fijar o cambiar los horarios falla, y si estaban fijados y sin reconfirmar, el trato se cancela solo al vencer el plazo. Para publicar otro «se busca» hay que cancelarlo antes: la API ya lo admite, pero la web no tiene el botón hasta que se fusione el #78.
- **No borra los conciertos de ejemplo,** tampoco los que tengan ese correo. Para eso, `tools.example_gigs remove`.
- **Lo que no alcanza,** y hay que mirar a mano:
  - El nombre o el teléfono que otra persona escribió en su hoja: «A quién llamar», quién dijo «Nos vale» o el nombre de una banda. Con solo el correo no se sabe que son suyos. Si la petición los nombra, borra esa hoja o cámbialo a mano.
  - Los correos ya enviados, que puede guardar el proveedor (Resend).
  - La página pública de un «se busca» borrado, que puede verse una vez más, como con los conciertos de ejemplo.

## Si algo no encaja

Si un ticket parece pedir algo que contradice esta guía o un ADR, no lo resuelvas por tu cuenta. Déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
