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
- **La hora la da el reloj, que es un puerto.** Ninguna regla pregunta la hora al sistema. Así las pruebas la fijan.
- **La hora entra en el SQL como parámetro.** Ninguna consulta ni valor por defecto usa `now()`: la base de datos tiene su propio reloj, y las pruebas no lo fijan.
- **Lo que depende de una fecha se calcula al leer.** Un «se busca» vencido o un trato sin reconfirmar a tiempo no los cambia ninguna tarea programada: el estado sale de comparar sus fechas con el reloj.
- **La fecha y los horarios del concierto se guardan en la hora de la sala, no como un instante.** La zona la da `gig_time_zone`, y el dominio la recibe como parámetro.
- **El correo sale por su puerto.** En las pruebas no se envía nada.
- **La validación de lo que entra y sale por HTTP vive en el borde,** con los modelos del framework. El dominio usa tipos de la biblioteca estándar.
- **Cada error lleva un código estable.** Quien llama a la API decide con el código, nunca con el mensaje. El cuerpo de un error es solo ese código, como `{"code": "deal_reconfirmed"}`, en `snake_case` y sin prefijos, y un código no se renombra. Un fallo de validación responde 422 con `{"code": "validation_failed"}`. Los errores que FastAPI genera solo salen con esta misma forma.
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

## Si algo no encaja

Si un ticket parece pedir algo que contradice esta guía o un ADR, no lo resuelvas por tu cuenta. Déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
