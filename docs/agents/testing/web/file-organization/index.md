# Dónde vive cada fichero de prueba

Las pruebas de una pantalla viven junto a ella, en una carpeta `__tests__/`.

## La carpeta

Cada recorrido tiene su `__tests__/`, dentro de su carpeta y al lado de la pantalla. Los nombres de carpeta de este ejemplo son ilustrativos.

```
src/features/gig-sheet/
├── data/
├── model/
├── views/
├── GigSheetScreen.tsx
├── index.ts
└── __tests__/
    ├── GigSheet.test.tsx                ← la prueba principal
    ├── GigSheet.AssignPieces.test.tsx   ← un aspecto: repartir las piezas
    ├── GigSheet.ErrorHandling.test.tsx  ← un aspecto: los errores
    ├── setupTests.ts                    ← la red simulada y los dobles del framework
    ├── handlers.ts                      ← lo que responde la red por defecto
    ├── mocks.ts                         ← los datos, tal como los da la API
    └── helpers.ts                       ← lo que hace la persona
```

Si un recorrido tiene más de una pantalla, todas comparten el `__tests__/` del recorrido, y el nombre de cada fichero dice de cuál es.

El `__tests__/` de un recorrido es de sus pruebas de pantalla. Lo demás va así:

| Qué | Dónde |
|---|---|
| La prueba unitaria de un fichero del modelo, cuando le toca tenerla: [../model-unit-tests.md](../model-unit-tests.md) | A su lado: `model/deadline.test.ts` |
| La historia de una vista | A su lado: `views/PieceList.stories.tsx` |
| La prueba unitaria de un componente UI: [../ui-component-unit-tests.md](../ui-component-unit-tests.md) | En el `__tests__/` del componente, con su `helpers.ts` |

## Cómo se llama cada fichero

```
{Pantalla}.{Aspecto}.test.tsx
```

El nombre dice **qué pantalla es** y **qué hace la persona en ella.** La carpeta ya dice de qué recorrido es, así que el nombre no lo repite.

| Patrón | Para qué | Ejemplo |
|---|---|---|
| `{Pantalla}.test.tsx` | La prueba principal: el primer pintado y el camino básico | `GigSheet.test.tsx`, `Board.test.tsx` |
| `{Pantalla}.{Aspecto}.test.tsx` | Un comportamiento concreto | `GigSheet.AssignPieces.test.tsx`, `Board.FilterByPiece.test.tsx` |
| `setupTests.ts` | La red simulada y los dobles del framework | Uno por `__tests__/` |
| `handlers.ts` | Lo que responde la red por defecto | Uno por `__tests__/` |
| `mocks.ts` | Los datos, tal como los da la API | Uno por `__tests__/` |
| `helpers.ts` | Las acciones de la persona | Uno por `__tests__/` |

- **`{Pantalla}` es el nombre de la pantalla sin `Screen`:** `GigSheetScreen.tsx` da `GigSheet`.
- **Va siempre en inglés,** aunque la dirección pública esté en castellano. El nombre de un fichero de prueba es código, no un texto que lea quien usa el producto.
- **Cuando la pantalla enseña un solo recurso** de una lista, y hace falta distinguirla de la lista, lleva `.Detail`: `Deal.Detail.test.tsx`, `Deal.Detail.Reconfirm.test.tsx`.

## Cuándo se parte un fichero

Está en [split-when.md](split-when.md). En corto:

- **Se queda junto** lo que es un mismo comportamiento en un flujo seguido.
- **Se parte** cuando hay aspectos claros y el fichero crece. Cada aspecto va a su fichero, con un nombre que diga cuál es.

## Un ejemplo completo

```
src/features/board/
├── BoardScreen.tsx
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

## El orden en que se prepara una prueba

1. **La preparación global,** una sola vez. La carga la configuración de Vitest. Está en [../setup/global-setup.md](../setup/global-setup.md).
2. **`__tests__/setupTests.ts`,** la del recorrido. Cada fichero de prueba la importa en su primera línea.
3. **El `beforeEach()` del fichero,** si ese aspecto necesita una preparación propia.

## Qué leer después

1. [split-when.md](split-when.md), para saber cuándo partir.
2. [../patterns/api-mocks.md](../patterns/api-mocks.md), para `mocks.ts`, `handlers.ts` y las variantes de red.
3. [../patterns/interaction-helpers.md](../patterns/interaction-helpers.md), para lo que va en `helpers.ts`.

## Resumen

| Concepto | Dónde | Para qué |
|---|---|---|
| Las pruebas de una pantalla | `features/<recorrido>/__tests__/` | Todas las de ese recorrido |
| La prueba principal | `{Pantalla}.test.tsx` | El primer pintado y el camino básico |
| Las pruebas por aspecto | `{Pantalla}.{Aspecto}.test.tsx` | Un comportamiento concreto |
| La preparación del recorrido | `__tests__/setupTests.ts` | La red simulada y los dobles del framework |
| La red por defecto | `__tests__/handlers.ts` | Lo que responde cada dirección |
| Los datos | `__tests__/mocks.ts` | Las respuestas, tal como las da la API |
| Los helpers | `__tests__/helpers.ts` | Las acciones de la persona |
