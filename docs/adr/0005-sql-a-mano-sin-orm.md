# El acceso a datos es SQL escrito a mano, sin ORM

La API de backline lee y escribe en PostgreSQL con psycopg y consultas escritas a mano, reunidas en una capa fina de repositorios. Las migraciones se escriben a mano con Alembic, cada una con su vuelta atrás. No hay ORM.

Lo decidimos así porque el código del servidor lo escriben agentes y David tiene que poder explicarlo, cambiarlo y depurarlo sin ellos. Una consulta a la vista se lee tal cual; un ORM añade una capa que hay que conocer antes de saber qué consulta sale. Y el producto todavía es pequeño: en torno a una docena de tablas y una treintena de operaciones cortas.

La dificultad de backline no está en las consultas sino en las reglas: los estados de un trato, los plazos y quién puede hacer qué. Esas reglas viven en un módulo propio, sin SQL dentro, que es el que comprueban la matriz de autorización y los tests de mutación. Un ORM no las simplificaría.

## Opciones consideradas

- **SQLAlchemy con su ORM, o SQLModel.** Es lo habitual con FastAPI y los agentes tienen más ejemplos. Ahorra código repetitivo y esconde las consultas.

## Consecuencias

- Hay más código repetitivo que con un ORM.
- La decisión se puede revisar. David: el ORM «puede venir más tarde, si se vuelve todo más complejo». La señal es que los repositorios empiecen a repetir el mismo montaje de objetos anidados o a componer filtros a trozos.
- Cambiar a un ORM tocaría solo la capa de repositorios, si las reglas siguen fuera de ella.
