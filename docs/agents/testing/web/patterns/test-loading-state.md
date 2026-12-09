# Prueba tipo: mientras se espera

Lo que la persona ve mientras llega el dato. Va en `{Pantalla}.LoadingState.test.tsx`.

En este producto la espera se dice con un aviso con texto. No hay esqueletos animados.

## La forma

La red no responde nunca. Es una variante con nombre:

```tsx
import { server } from './setupTests'
import { beforeEach, expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { delay, http, HttpResponse } from 'msw'
import { BoardScreen } from '../BoardScreen'
import { boardMock } from './mocks'

function withPendingBoard() {
  server.use(
    http.get(`${API_BASE}/boards/:city`, async () => {
      await delay('infinite')
      return HttpResponse.json(boardMock)
    }),
  )
}

beforeEach(() => {
  withPendingBoard()
})

it('shows a waiting notice while the board loads', async () => {
  render(<BoardScreen />)

  const waiting = await screen.findByRole('status')
  expect(waiting).toHaveTextContent(/cargando el tablón/i)
})

it('does not show the list while the board loads', async () => {
  render(<BoardScreen />)

  await screen.findByRole('status')
  const board = screen.queryByRole('list', { name: /se busca en bilbao/i })
  expect(board).not.toBeInTheDocument()
})

it('disables the filters while the board loads', async () => {
  render(<BoardScreen />)

  const pieceFilter = await screen.findByRole('searchbox', { name: /pieza/i })
  expect(pieceFilter).toBeDisabled()
})
```

`API_BASE` sale de donde dice [api-mocks.md](api-mocks.md).

## Lo que se cuida

- **El aviso se localiza por su rol,** `status`, y su texto se comprueba dentro.
- **Se comprueba también lo que aún no se ve** y lo que no se puede usar todavía.
- **No se espera de verdad.** Ni un temporizador ni un retraso con milisegundos: la respuesta no llega y punto.
- **Que el aviso desaparece** cuando llega el dato es otra prueba, y va con `waitFor`, como dice [../style-rules/async-waitfor.md](../style-rules/async-waitfor.md).

## Resumen

| Concepto | Cómo |
|---|---|
| La red no responde | Una variante `with…()` con `delay('infinite')` |
| El aviso | `findByRole('status')`, y su texto |
| Lo que aún no está | `queryByRole` con `.not` |
| Lo que no se puede usar | `toBeDisabled()` |
