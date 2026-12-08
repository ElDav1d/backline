# `helpers.ts`: lo que hace la persona

Toda acción de la persona vive en `helpers.ts`. Una prueba no llama a `userEvent`.

Vale para las pruebas de pantalla y para las pruebas unitarias de los componentes UI.

## La regla de oro

**Un helper es encontrar un elemento y hacer con él lo que haría la persona.**

No es un helper:

- Una consulta sola.
- Un `waitFor` solo.
- Una comprobación sola.
- Varias acciones que no tienen que ver entre sí.

La prueba que lo decide: si tu helper no llama a ningún método de `userEvent`, como `click`, `type`, `clear` o `hover`, no es un helper.

## La forma mínima

```ts
// src/features/board/__tests__/helpers.ts
import { screen } from '@/testing/render'
import userEvent from '@testing-library/user-event'

// ✅ Encontrar y pulsar
export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', { name: /volver a intentarlo/i })
  await user.click(tryAgainButton)
}

// ✅ Encontrar y escribir
export const typeInPieceFilter = async (text: string) => {
  const user = userEvent.setup()
  const pieceFilter = await screen.findByRole('searchbox', { name: /pieza/i })
  await user.clear(pieceFilter)
  if (text) await user.type(pieceFilter, text)
}
```

- **Cada helper crea su `user`** con `userEvent.setup()`. No se llama a `userEvent.click()` directamente.
- **El elemento se localiza por rol y nombre accesible,** como en cualquier prueba.

## Toda acción va a `helpers.ts`

Si tu prueba llama a `userEvent`, sácalo a un helper. Sin excepciones: ni porque sea sencillo, ni porque solo se use una vez.

```tsx
// ❌ userEvent en la prueba
const user = userEvent.setup()
const publishButton = screen.getByRole('button', { name: /publicar/i })
await user.click(publishButton)

// ✅
await clickPublish()
```

El motivo es doble. La prueba se lee mejor, porque dice qué hace la persona y no cómo. Y cada forma de localizar un elemento vive en un solo sitio.

## Helpers válidos

**Encontrar y pulsar:**

```ts
export const clickPublish = async () => {
  const user = userEvent.setup()
  const publishButton = screen.getByRole('button', { name: /publicar/i })
  await user.click(publishButton)
}
```

**Encontrar y escribir:**

```ts
export const typeDeadline = async (date: string) => {
  const user = userEvent.setup()
  const deadlineField = screen.getByLabelText(/fecha límite/i)
  await user.clear(deadlineField)
  await user.type(deadlineField, date)
}
```

**Acotar y actuar:**

```ts
export const clickProvidePiece = async (pieceName: string) => {
  const user = userEvent.setup()
  const pieces = screen.getByRole('list', { name: /piezas del concierto/i })
  const piece = within(pieces).getByRole('listitem', { name: new RegExp(pieceName, 'i') })
  const provideButton = within(piece).getByRole('button', { name: /la ponemos/i })
  await user.click(provideButton)
}
```

**Varias acciones, si son una sola cosa para la persona:**

```ts
// «Rellenar y publicar el se busca»
export const publishWanted = async (piece: string, deadline: string) => {
  const user = userEvent.setup()
  const pieceField = screen.getByLabelText(/pieza/i)
  await user.type(pieceField, piece)
  const deadlineField = screen.getByLabelText(/fecha límite/i)
  await user.type(deadlineField, deadline)
  const publishButton = screen.getByRole('button', { name: /publicar/i })
  await user.click(publishButton)
}
```

Un helper solo actúa. No comprueba nada.

## Helpers que no lo son

```ts
// ❌ Una consulta sola: se escribe en la prueba
export const getPieces = () => screen.getByRole('list', { name: /piezas del concierto/i })

// ❌ Un waitFor solo: esperar y comprobar va en la prueba
export const waitForBoardToLoad = () =>
  waitFor(() => {
    const board = screen.getByRole('list', { name: /se busca en bilbao/i })
    expect(board).toBeInTheDocument()
  })

// ❌ Una comprobación sola: las comprobaciones van en la prueba
export const checkPieceExists = (name: string) => {
  const piece = screen.getByRole('listitem', { name })
  expect(piece).toBeInTheDocument()
}

// ❌ Acciones sin relación: son dos helpers
export const interactWithPage = async () => {
  const user = userEvent.setup()
  const anyButton = screen.getByRole('button', { name: /publicar/i })
  await user.click(anyButton)
  const cityFilter = screen.getByRole('searchbox', { name: /ciudad/i })
  await user.type(cityFilter, 'Bilbao')
}
```

## Un helper no llama a otro helper

Un helper que encadena helpers es una caja negra: la prueba no se puede leer sin saltar a otra definición.

```ts
// ❌ Caja negra
export const setUpFilteredBoard = async () => {
  await typeInCityFilter('Bilbao')
  await typeInPieceFilter('cabezal')
  await clickOnlyOpenPosts()
}
```

```tsx
// ✅ Los pasos, a la vista en cada prueba
it('shows all the posts again when the user clears the filter', async () => {
  render(<BoardScreen />)
  await typeInCityFilter('Bilbao')
  await typeInPieceFilter('cabezal')

  await typeInPieceFilter('')

  await waitFor(() => {
    const board = screen.getByRole('list', { name: /se busca en bilbao/i })
    const posts = within(board).getAllByRole('listitem')
    expect(posts).toHaveLength(2)
  })
})
```

La repetición es a propósito. Cada `it()` se entiende solo, aunque repita los pasos de otro. **Que una prueba sea independiente y se lea sola pesa más que no repetir.**

## Cada elemento, en una constante con nombre

Todo elemento que se saca de lo pintado se guarda en una constante con un nombre que diga qué es, antes de usarlo. Vale para los helpers y para las pruebas. El detalle está en [../style-rules/queries.md](../style-rules/queries.md).

```ts
// ❌ La consulta, pasada directamente a la acción
await user.click(screen.getByRole('button', { name: /publicar/i }))

// ✅
const publishButton = screen.getByRole('button', { name: /publicar/i })
await user.click(publishButton)
```

## Cómo se ordena `helpers.ts`

Por lo que hace la persona, en grupos:

```ts
// Filtros
export const typeInCityFilter = async (city: string) => { ... }
export const typeInPieceFilter = async (piece: string) => { ... }

// Navegación
export const clickPost = async (piece: string) => { ... }
export const clickBack = async () => { ... }

// Formularios
export const publishWanted = async (piece: string, deadline: string) => { ... }
```

## Cómo se usa en una prueba

```tsx
// src/features/board/__tests__/Board.FilterByPiece.test.tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@/testing/render'
import { BoardScreen } from '../BoardScreen'
import { typeInPieceFilter } from './helpers'

it('shows only the matching posts when the user types a piece', async () => {
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })

  await typeInPieceFilter('cabezal')

  await waitFor(() => {
    const posts = within(board).getAllByRole('listitem')
    expect(posts).toHaveLength(1)
  })
})
```

## Resumen

| Qué hace | ¿Es un helper? | Dónde va |
|---|---|---|
| Encontrar y pulsar | Sí | `helpers.ts` |
| Encontrar y escribir | Sí | `helpers.ts` |
| Varias acciones que son una para la persona | Sí | `helpers.ts` |
| Solo encontrar | No | En la prueba |
| Solo esperar | No | En la prueba |
| Solo comprobar | No | En la prueba |
| Llamar a otros helpers | No | Los pasos van en la prueba |
