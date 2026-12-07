# Hexagonal en el servidor; en la web, capas por recorrido y sin puertos

El servidor de backline sigue una arquitectura hexagonal en su versión corta. Tiene tres zonas: el dominio, con las reglas y sin más dependencia que la biblioteca estándar; la aplicación, con un caso de uso por operación; y los adaptadores, que son las rutas HTTP de entrada y los repositorios, el correo y el reloj de salida. Los puertos son tipos que declaran lo que la aplicación necesita de fuera. Una regla de importación, comprobada en la CI, impide que el dominio conozca el framework o la base de datos.

La web no es hexagonal. Se ordena por recorridos, y dentro de cada uno hay cuatro papeles: datos, que es el único que conoce la API; modelo, que es TypeScript sin React; vistas, que lo reciben todo por propiedades; y pantalla, que junta los otros tres. La dependencia va en una sola dirección y la comprueba el lint.

Lo decidimos así porque la arquitectura hexagonal sirve para aislar las reglas de negocio, y en backline esas reglas están en el servidor: los estados de un trato, los plazos y quién puede hacer qué. La web solo presenta (ADR 0004). Lo que sí tiene es lógica de presentación, formularios y datos guardados para leer sin cobertura, y eso pide un sitio para cada cosa y una dirección de dependencias, no puertos. El puerto entre los dos lados ya existe y está escrito: es el contrato OpenAPI.

## Opciones consideradas

- **Hexagonal completa también en la web,** con puertos, casos de uso y entidades en el front. No hay reglas de negocio que proteger, y habría que declarar a mano un puerto que el contrato OpenAPI ya da.
- **Capas sin regla de importación en el servidor.** Más simple de montar. Pero el código lo escriben agentes, y una frontera que nada comprueba se pierde.
- **Solo carpetas por recorrido en la web.** Dicen dónde va cada fichero, pero no quién puede conocer a quién ni dónde vive cada tipo de lógica y de estado.

## Consecuencias

- Toda operación del servidor pasa por un caso de uso, aunque sea un CRUD, porque ahí se comprueba el permiso.
- No hay repositorios falsos en memoria. Los casos de uso se prueban entrando por la ruta HTTP contra un PostgreSQL de verdad. Solo el correo y el reloj tienen una versión de prueba.
- La API devuelve, con cada trato, hoja o «se busca», las acciones que quien lo mira tiene permitidas. La web enseña u oculta botones con ese dato y no repite ninguna regla.
- En la web no hay almacén global de estado. Lo del servidor vive en la caché de datos, lo que se está mirando vive en la dirección, y un formulario vive en el formulario.
- El modelo de la web puede volverse un cajón de sastre. La señal de que algo va mal es una función del modelo que decide si alguien puede hacer algo: eso es del servidor.
- Se revisa si la web empieza a escribir sin cobertura y a sincronizar después, o si aparece un segundo servidor.
