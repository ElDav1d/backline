# El registro de las especificaciones

Lo que David hace a mano, sin agente. Cómo se usa, en `docs/agents/specs.md`.

## Los cambios a mano

Antes de aprobar una especificación, David añade un caso que no estaba o cambia una regla, mira qué prueba se pone en rojo y lo deshace. Si lo deshace, en la tabla no queda rastro: lo apunta aquí, y su commit es el de esta línea.

| Fecha | Especificación | Qué regla cambió | Qué prueba se puso en rojo |
|---|---|---|---|
| 18 de diciembre de 2026 | Lo que enseña la página pública | En `specs/public_page_decoys.csv`, el correo de quien responde, `reply.email`, pasó de `private` a `closed_list`, sin señuelo | `test_every_closed_list_is_one_in_the_database`: la base de datos no limita esa columna a unos valores fijos |

## Las defensas sin agente

Una por pieza: los permisos, las migraciones, la página pública y los eventos. David explica la pieza, cambia una regla en vivo, del fichero de datos al código, y encuentra el fallo plantado en una rama.

| Fecha | Pieza | La explica | Cambia una regla | Encuentra el fallo | Resultado |
|---|---|---|---|---|---|
