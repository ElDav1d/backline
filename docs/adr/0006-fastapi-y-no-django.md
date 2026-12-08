# La API es FastAPI, no Django

La API de backline se escribe con FastAPI. Es solo la capa HTTP: valida lo que entra y lo que sale, publica el esquema OpenAPI y monta las dependencias. No trae ORM, ni plantillas, ni estructura de carpetas.

Lo decidimos así por tres razones. FastAPI genera el esquema OpenAPI a partir de los tipos del código, y de ese esquema salen los tipos de TypeScript de la web: si un agente cambia la API y no la web, falla la compilación. No impone forma de guardar ni de ordenar el código, así que encaja con el SQL escrito a mano (ADR 0005) y con la arquitectura del servidor (ADR 0007). Y tiene poca magia: lo que hace se lee en el código, y eso cuenta cuando David tiene que explicarlo y cambiarlo sin agentes.

## Opciones consideradas

- **Django, con Django Ninja para la API.** Su valor es lo que trae hecho, y casi nada se usaría: el ORM y las migraciones generadas chocan con el ADR 0005, y las plantillas y los formularios, con el ADR 0004. Lo que sí se usaría son las sesiones y el panel de administración. Además, su modelo es a la vez la tabla y el sitio de las reglas, y separar ambas cosas es trabajar contra el framework.

## Consecuencias

- La identidad y las sesiones se escriben a mano.
- No hay panel de administración. Mirar y corregir datos se hace con la consola SQL del proveedor de la base de datos, y retirar un «se busca» abusivo es una consulta a mano.
- FastAPI sigue en versión 0.x, así que se fija la versión exacta.
- Django ganaría si el HTML saliera de Python o si el panel de administración pesara más que todo lo demás. Hoy no es el caso.
