# Dónde vive cada fichero de prueba

Se prueba lo que hace la persona: entra en una dirección, encuentra unas cosas, hace otras y espera un resultado. Esa prueba vive junto a la página de esa dirección, y no depende de cómo esté ordenado el código por dentro. Así el código de dentro puede reordenarse sin que cambien las pruebas.

## La carpeta

**Las pruebas de una página viven junto a ella,** en una carpeta `__tests__/` al lado de su `page.tsx`, dentro de `apps/web/app/`.

**Se anidan como se anidan las direcciones.** Cada carpeta de `app/` que tiene su `page.tsx` tiene su propio `__tests__/`. En backline:

```
apps/web/app/
└── (session)/
    ├── layout.tsx
    └── hojas/
        └── [link]/
            ├── page.tsx                              ← /hojas/[link]
            ├── __tests__/
            │   ├── GigSheet.Detail.test.tsx          ← la prueba principal
            │   ├── GigSheet.Detail.Pieces.test.tsx   ← un aspecto: las piezas y quién las pone
            │   ├── setupTests.ts                     ← la red simulada y los dobles de Next
            │   ├── handlers.ts                       ← lo que responde la red por defecto
            │   ├── mocks.ts                          ← los datos, tal como los da la API
            │   └── helpers.ts                        ← lo que hace la persona
            ├── quien/
            │   ├── page.tsx                          ← /hojas/[link]/quien
            │   └── __tests__/
            │       ├── GigSheetWho.test.tsx
            │       ├── setupTests.ts
            │       ├── handlers.ts
            │       ├── mocks.ts
            │       └── helpers.ts
            └── piezas/
                └── [piece]/
                    ├── page.tsx                      ← /hojas/[link]/piezas/[piece]
                    └── __tests__/
                        ├── GigSheetPiece.Detail.test.tsx
                        └── setupTests.ts, handlers.ts, mocks.ts y helpers.ts
```

Los aspectos de este ejemplo son ilustrativos. Las carpetas y los ficheros principales son los de la tabla de las rutas, más abajo.

**Un `__tests__/` dentro de `app/` no crea ninguna dirección.** Next solo publica lo que devuelven los ficheros con nombre reservado, como `page`, `route` y `layout`. Además, una carpeta que empieza por `_` es privada para Next: ni ella ni lo que lleva dentro entran en el enrutado.

## Cada prueba pinta la página de su carpeta

La prueba de una ruta, un `route.ts`, no pinta: pide `../route` y mira lo que devuelve. Es lo mismo con otra puerta, y está en [../patterns/test-route.md](../patterns/test-route.md).

```tsx
import Page from '../page'
```

**Nunca un componente interno:** ni la pantalla de un recorrido, ni una vista, ni un componente de `ui/`. Si la página junta varias funcionalidades, su prueba las cubre todas. Cómo se pinta cada tipo de página está en [../patterns/render.md](../patterns/render.md).

**Tampoco otra página, ni después de navegar.** Cuando la persona guarda y la página la lleva a otra, la prueba comprueba que se envía lo correcto y que la página navega (`navigation.push`), y ahí acaba. El flujo entero que cruza páginas, si se considera crítico, va a las pruebas de extremo a extremo (pregunta 202 del plan).

La carpeta de una funcionalidad, en `src/features/<recorrido>/`, es un corte vertical con sus datos, su modelo, sus vistas y su `ui/`. Las pruebas de sus páginas no viven allí.

## Cómo se llama cada fichero

| Patrón | Para qué | Ejemplo |
|---|---|---|
| `{RouteName}.test.tsx` | La prueba principal: el primer pintado y el camino básico | `GigSheetWho.test.tsx` |
| `{RouteName}.{Aspecto}.test.tsx` | Un comportamiento concreto | `Board.FilterByPiece.test.tsx` |
| `{Resource}.Detail.test.tsx` y `{Resource}.Detail.{Aspecto}.test.tsx` | Una ruta dinámica que enseña un solo recurso | `GigSheet.Detail.test.tsx`, `GigSheetPiece.Detail.ErrorHandling.test.tsx` |
| `setupTests.ts` | La red simulada y los dobles de Next | Uno por cada `__tests__/` |
| `handlers.ts` | Lo que responde la red por defecto | |
| `mocks.ts`, o una carpeta `mocks/` si crece | Los datos, tal como los da la API | |
| `helpers.ts` | Las acciones de la persona | |

- **`{RouteName}` recorre la dirección.** Cada segmento pone su concepto, en el orden de la dirección y pegados: `/hojas/[link]/quien` da `GigSheetWho`, y `/hojas/[link]/piezas/[piece]` da `GigSheetPiece.Detail`. Así el nombre dice de qué página es aunque se lea fuera de su carpeta.
- **El concepto va en inglés, no el segmento literal.** Una carpeta `hojas/` da `GigSheet`, y `quien/` da `Who`. El nombre de un fichero de prueba es código, no un texto que lea quien usa el producto.
- **Un segmento dinámico no pone palabra:** `[link]` es la hoja que ya nombra `hojas/`.
- **`.Detail` va cuando la ruta acaba en un segmento dinámico y enseña un solo recurso,** como `/hojas/[link]`, que enseña una hoja. Una ruta que cuelga de un segmento dinámico pero no enseña ese recurso no lo lleva: `/hojas/[link]/quien` es `GigSheetWho.test.tsx`.
- **La página de crear un recurso lleva `Create` detrás:** `/hojas/nueva` da `GigSheetCreate`, y `/hojas/[link]/piezas/nueva`, `GigSheetPieceCreate`.
- **Un grupo de rutas, como `(session)`, nunca sale en el nombre.** Ordena carpetas y no es parte de la dirección.

## Las rutas de hoy

Cada página que existe hoy en `apps/web/app/`, con la carpeta de sus pruebas y el nombre de su fichero principal. Una página nueva añade aquí su fila.

| Dirección | La página | Carpeta de sus pruebas, dentro de `apps/web/app/` | Fichero principal |
|---|---|---|---|
| `/` | La lista de los conciertos que organiza quien está identificado, a la que lleva la marca | `(session)/__tests__/` | `Gigs.test.tsx` |
| `/ejemplo` | El ejemplo de página pública del esqueleto: enseña si la API responde | `ejemplo/__tests__/` | `Example.test.tsx` |
| `/ejemplo/con-sesion` | El ejemplo de página con sesión del esqueleto | `(session)/ejemplo/con-sesion/__tests__/` | `ExampleWithSession.test.tsx` |
| `/hojas/nueva` | Escribir una hoja nueva | `hojas/nueva/__tests__/` | `GigSheetCreate.test.tsx` |
| `/hojas/[link]` | La hoja que abre su enlace | `(session)/hojas/[link]/__tests__/` | `GigSheet.Detail.test.tsx` |
| `/hojas/[link]/quien` | Decir quién eres antes de responder por tu banda | `(session)/hojas/[link]/quien/__tests__/` | `GigSheetWho.test.tsx` |
| `/hojas/[link]/nos-vale` | Decir, pieza a pieza, si a tu banda le vale la de otro o trae la suya | `(session)/hojas/[link]/nos-vale/__tests__/` | `GigSheetChoices.test.tsx` |
| `/hojas/[link]/dia` | Lo que le toca a la persona el día del concierto: qué carga, adónde va, a qué hora y a quién llama | `(session)/hojas/[link]/dia/__tests__/` | `GigSheetDay.test.tsx` |
| `/hojas/[link]/lista-de-carga` | Las piezas que carga la banda de quien mira | `(session)/hojas/[link]/lista-de-carga/__tests__/` | `GigSheetLoadList.test.tsx` |
| `/hojas/[link]/piezas/nueva` | Añadir una pieza a la hoja | `(session)/hojas/[link]/piezas/nueva/__tests__/` | `GigSheetPieceCreate.test.tsx` |
| `/hojas/[link]/piezas/[piece]` | Una pieza de la hoja, para cambiarla | `(session)/hojas/[link]/piezas/[piece]/__tests__/` | `GigSheetPiece.Detail.test.tsx` |
| `/hojas/[link]/se-busca/[wanted]` | El «se busca» publicado, visto por quien organiza | `(session)/hojas/[link]/se-busca/[wanted]/__tests__/` | `GigSheetWanted.Detail.test.tsx` |
| `/hojas/[link]/se-busca/[wanted]/cambiar` | Cambiar la fecha límite o el plan B de un «se busca» publicado | `(session)/hojas/[link]/se-busca/[wanted]/cambiar/__tests__/` | `GigSheetWantedEdit.test.tsx` |
| `/hojas/[link]/se-busca/[wanted]/respuestas/[reply]` | Una respuesta a un «se busca», leída por quien organiza | `(session)/hojas/[link]/se-busca/[wanted]/respuestas/[reply]/__tests__/` | `GigSheetWantedReply.Detail.test.tsx` |
| `/hojas/[link]/se-busca/[wanted]/respuestas/[reply]/retirar` | Confirmar que quien organiza retira la elección de una respuesta | `(session)/hojas/[link]/se-busca/[wanted]/respuestas/[reply]/retirar/__tests__/` | `GigSheetWantedReplyWithdraw.test.tsx` |
| `/tratos/[deal]` | El trato, abierto con el enlace del correo «Te han elegido»: aceptarlo, o lo que pasó con él | `(session)/tratos/[deal]/__tests__/` | `Deal.Detail.test.tsx` |
| `/tratos/[deal]/no-puedo` | Confirmar que quien fue elegido no puede llevar la pieza | `(session)/tratos/[deal]/no-puedo/__tests__/` | `DealDecline.test.tsx` |
| `/tratos/[deal]/cancelar` | Confirmar que una de las dos partes cancela el trato | `(session)/tratos/[deal]/cancelar/__tests__/` | `DealCancel.test.tsx` |
| `/se-busca/[wanted]/responder` | Responder a un «se busca» sin identificarse | `se-busca/[wanted]/responder/__tests__/` | `Reply.Detail.test.tsx` |
| `/sign-in` | Identificarse con el correo | `sign-in/__tests__/` | `SignIn.test.tsx` |
| `/privacidad` | Qué se hace con los datos de una persona, leída sin identificarse | `privacidad/__tests__/` | `Privacy.test.tsx` |

## Cada carpeta de pruebas se basta sola

**Un `__tests__/` no importa nada de otro `__tests__/`,** tampoco del de la carpeta de arriba. Cada uno lleva sus propios `mocks.ts`, `handlers.ts` y `helpers.ts`, aunque repitan los de otra página. Así se borra la carpeta de una página sin romper las pruebas de otra: se acepta repetir a cambio de no depender.

**La excepción es un dato grande que se repite mucho.** Cuando un mismo dato de la API pasa de unas 100 líneas y ya lo copian tres carpetas o más, sube a `apps/web/src/testing/mocks/`, fuera de `app/`, y cada carpeta lo importa de allí. Nunca se importa de la carpeta de otra página: al borrarla, se romperían las demás. Lo que vive en `src/testing/` son datos y preparación: nunca importa de `src/features/`, porque una prueba de página podría pintar a través de ello una pantalla sin que el lint lo vea. El primer fichero de `src/testing/` que lo necesite añade antes esa regla al lint (PR #286).

## Las pruebas que no son de una página

| Qué | Dónde |
|---|---|
| Lo que devuelve un `route.ts` o `route.tsx` | En el `__tests__/` de la carpeta de esa ruta, como `app/se-busca/[wanted]/tarjeta/__tests__/`. Importa `../route` desde su `helpers.ts` y le hace la petición; el lint la deja pasar como a `../page`. Cómo, en [../patterns/test-route.md](../patterns/test-route.md) |
| Lo que hace una `layout.tsx`, como la de `(session)` | En el `__tests__/` de la carpeta de esa `layout.tsx`: `app/(session)/__tests__/`. Pinta `../layout`, que el lint deja pasar. La primera prueba de un layout añade a `apps/web/eslint.testing.test.ts` el caso que lo comprueba, porque hoy no lo cubre ninguno (PR #286) |
| El dato que una página pública pide en el servidor | En el `__tests__/` de su página. Cómo se pinta, en [../patterns/render.md](../patterns/render.md) |
| La historia de una vista | A su lado, en la carpeta de su pantalla: `piece/PieceView.stories.tsx` |
| La prueba unitaria de un componente UI del paquete: [../ui-component-unit-tests.md](../ui-component-unit-tests.md) | En el `__tests__/` del componente, con su `helpers.ts` |

## Cuándo se parte un fichero

Está en [split-when.md](split-when.md). En corto:

- **Se queda junto** lo que es un mismo comportamiento en un flujo seguido.
- **Se parte** cuando hay aspectos claros y el fichero pasa de unas 8 a 12 pruebas, o de unas 250 líneas. Cada aspecto va a su fichero, con un nombre que diga cuál es.

## Un ejemplo completo

Una página con aspectos partidos. Es el tablón ilustrativo de los ejemplos de la guía, que pide sus datos en el navegador: lo explica [../patterns/index.md](../patterns/index.md).

```
app/tablon/[city]/
├── page.tsx
└── __tests__/
    ├── Board.test.tsx                ← el primer pintado y el camino básico
    ├── Board.FilterByCity.test.tsx   ← filtrar por ciudad
    ├── Board.FilterByPiece.test.tsx  ← filtrar por pieza
    ├── Board.LoadingState.test.tsx   ← la espera
    ├── Board.ErrorHandling.test.tsx  ← los errores
    ├── setupTests.ts
    ├── handlers.ts
    ├── mocks.ts
    └── helpers.ts
```

`/tablon/bilbao` enseña los «se busca» de una ciudad, no un solo recurso: por eso es `Board`, sin `.Detail`.

## El orden en que se prepara una prueba

1. **La preparación global,** una sola vez. La carga la configuración de Vitest. Está en [../setup/global-setup.md](../setup/global-setup.md).
2. **`__tests__/setupTests.ts`,** la de la carpeta de la página. Cada fichero de prueba la importa en su primera línea.
3. **El `beforeEach()` del fichero,** si ese aspecto necesita una preparación propia.

## Qué leer después

1. [split-when.md](split-when.md), para saber cuándo partir.
2. [../patterns/render.md](../patterns/render.md), para pintar la página.
3. [../patterns/api-mocks.md](../patterns/api-mocks.md), para `mocks.ts`, `handlers.ts` y las variantes de red.
4. [../patterns/interaction-helpers.md](../patterns/interaction-helpers.md), para lo que va en `helpers.ts`.

## Resumen

| Concepto | Dónde | Para qué |
|---|---|---|
| Las pruebas de una página | `app/<ruta>/__tests__/`, junto a su `page.tsx` | Todo lo que hace la persona en esa dirección |
| Lo que se pinta | `import Page from '../page'` | La página, nunca un componente interno |
| La prueba principal | `{RouteName}.test.tsx`, o `{Resource}.Detail.test.tsx` | El primer pintado y el camino básico |
| Las pruebas por aspecto | `{RouteName}.{Aspecto}.test.tsx` | Un comportamiento concreto |
| La preparación | `__tests__/setupTests.ts` | La red simulada y los dobles de Next |
| La red por defecto | `__tests__/handlers.ts` | Lo que responde cada dirección |
| Los datos | `__tests__/mocks.ts`, o `mocks/` | Las respuestas, tal como las da la API |
| Los helpers | `__tests__/helpers.ts` | Las acciones de la persona |
