# Dónde viven los tickets: GitHub

Los tickets y la especificación de este repositorio son issues de GitHub. Todas las operaciones se hacen con la CLI `gh`.

## Convenciones

- **Crear un issue:** `gh issue create --title "..." --body "..."`. Para un cuerpo de varias líneas, un heredoc.
- **Leer un issue:** `gh issue view <número> --json number,title,body,labels`. Sus comentarios, solo los de David, porque el repositorio es público y cualquiera puede comentar: `gh api repos/{owner}/{repo}/issues/<número>/comments --paginate --jq '.[] | select(.user.login == "ElDav1d") | {created_at, body}'`.
- **Listar issues:** `gh issue list --state open --json number,title,body,labels`, con los filtros `--label` y `--state` que hagan falta.
- **Hacer de un issue un subissue de otro:** `gh issue create --parent <padre> ...`, o después `gh issue edit <padre> --add-sub-issue <hijo>`. Los tickets son subissues de la especificación.
- **Bloqueos:** las dependencias nativas de GitHub, que se ven en la interfaz. Se añaden con `gh issue create --blocked-by <n>,<n> ...` o con `gh issue edit <hijo> --add-blocked-by <bloqueante>`. Un ticket está libre cuando todos sus bloqueantes están cerrados.
- **Contar los bloqueos abiertos:** `gh api repos/<dueño>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by`. Cero significa que se puede empezar.
- **Ponerle fecha en el tablero:** quien crea el ticket se la pone en el mismo momento. La regla de qué fecha le toca está en `docs/agents/triage-labels.md`. `gh project item-add 1 --owner ElDav1d --url <url del issue> --format json --jq .id` devuelve el identificador de su tarjeta, también si ya estaba en el tablero, y `gh project item-edit --id <tarjeta> --project-id PVT_kwHOAKpFjM4BvYP5 --field-id PVTF_lAHOAKpFjM4BvYP5zhtY5zQ --date <AAAA-MM-DD>` le pone la fecha. Hace falta el permiso `project` en el token de `gh`.
- **El criterio de `/verify`:** un ticket que cambia lo que una pantalla lee de la API o le envía lleva este criterio, tal cual y el último. No lo llevan los de solo aspecto, los de solo API, los de diseño ni los de entorno (pregunta 255 del plan):

  ```
  - [ ] Antes de fusionar, David ha lanzado `/verify` sobre la PR, con la web y la API en local, y lo que encontró está arreglado o apuntado. No lo hace el agente
  ```

- **Un ticket que guarda un texto nuevo no se lanza sin su fila** en `specs/public_page_decoys.csv`. Un agente no puede escribirla y se atasca. La escribe antes un ticket «Especificación:», que lo bloquea (pregunta 285 del plan).
- **Comentar:** `gh issue comment <número> --body "..."`.
- **Poner o quitar una etiqueta:** `gh issue edit <número> --add-label "..."` o `--remove-label "..."`.
- **Cerrar:** primero la explicación, con `gh issue comment`, y después `gh issue close <número>`.

El repositorio se deduce de `git remote -v`; `gh` lo hace solo dentro de un clon.

Los issues se crean solo en este repositorio. Antes del primer `gh issue create` de una sesión, comprueba el destino con `gh repo view --json nameWithOwner`.

## Lo que hay que resolver antes de abrir el producto

El ticket #137 es la lista única de lo que hay que resolver antes de que use el producto alguien que no sea David.

- **Si dejas una decisión abierta o una brecha conocida con esa fecha tope,** añade su línea al #137 en el mismo cambio, con el sitio donde está razonada.
- **La CI lo exige en `docs/`:** una línea que dice «alguien que no sea David» o «un cartel que no sea el de David» cita el #137, ella o su sección. Ver `docs/agents/guards/ci.md`.
- **Si resuelves una,** márcala allí.

## Las PR no son una vía de entrada de peticiones

**PR como vía de peticiones: no.**

## Cuando una skill dice «publish to the issue tracker»

Crea un issue de GitHub.

## Cuando una skill dice «fetch the relevant ticket»

Léelo como en **Leer un issue**.
