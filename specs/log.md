# El registro de las especificaciones

Lo que David hace a mano, sin agente. Cómo se usa, en `docs/agents/specs.md`.

## Los cambios a mano

Antes de aprobar una especificación, David añade un caso que no estaba o cambia una regla, mira qué prueba se pone en rojo y lo deshace. Si lo deshace, en la tabla no queda rastro: lo apunta aquí, y su commit es el de esta línea.

| Fecha                   | Especificación                  | Qué regla cambió                                                                                                                               | Qué prueba se puso en rojo                                                                                                                                                                |
| ----------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 18 de diciembre de 2026 | Lo que enseña la página pública | En `specs/public_page_decoys.csv`, el correo de quien responde, `reply.email`, pasó de `private` a `closed_list`, sin señuelo                  | `test_every_closed_list_is_one_in_the_database`: la base de datos no limita esa columna a unos valores fijos                                                                              |
| 20 de diciembre de 2026 | La matriz de permisos           | En `specs/permissions.csv`, quité las filas de `publish_wanted` de `replier`, `supplier` y `anyone`                                            | `test_every_who_has_a_row_for_every_action`: falta una fila para cada uno de los tres con `publish_wanted`                                                                                |
| 20 de diciembre de 2026 | Lo que enseña la página pública | En `specs/public_page_decoys.csv`, el plan B «Con qué se toca», `wanted.plan_b_played_with`, pasó de `private` a `closed_list`, con su señuelo | `test_every_closed_list_is_one_in_the_database` y `test_every_private_column_has_a_decoy_of_its_own`: la columna no está limitada a unos valores fijos, y lleva señuelo sin ser `private` |
| 21 de diciembre de 2026 | La matriz de permisos           | En `specs/permissions.csv`, quité la fila de `decline_deal` de `anyone`                                                                        | `test_every_who_has_a_row_for_every_action`: falta una fila para `anyone` y `decline_deal`                                                                                                |
| 21 de diciembre de 2026 | Lo que enseña la página pública | En `specs/public_page_decoys.csv`, las especificaciones de una respuesta, `reply.specs`, pasaron de `private` a `public`, con su señuelo       | `test_every_private_column_has_a_decoy_of_its_own`: la columna lleva señuelo sin ser `private`                                                                                            |
| 29 de diciembre de 2026 | La matriz de permisos | En `specs/permissions.csv`, la fila de `supplier`, `reconfirm` y `gig_day` pasó de `no` a `yes` | `test_row_in_the_domain` y `test_row_over_http` de `permissions.csv:207`: el código no deja reconfirmar ese día |

## Las defensas sin agente

Una por pieza: los permisos, las migraciones, la página pública y los eventos. David explica la pieza, cambia una regla en vivo, del fichero de datos al código, y encuentra el fallo plantado en una rama.

| Fecha | Pieza | La explica | Cambia una regla | Encuentra el fallo | Resultado |
| ----- | ----- | ---------- | ---------------- | ------------------ | --------- |
