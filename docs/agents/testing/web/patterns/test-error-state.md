# Prueba tipo: cuando algo falla

Lo que la persona ve cuando la API responde con un error o no hay conexión. Va en `{Pantalla}.ErrorHandling.test.tsx`.

## La forma

El fallo es una variante de red con nombre. Si todas las pruebas del fichero la necesitan, va en el `beforeEach()`.

```tsx
import { server } from './setupTests'
import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@/testing/render'
import { http, HttpResponse } from 'msw'
import { BoardScreen } from '../BoardScreen'
import { clickTryAgain } from './helpers'

function withServerError() {
  server.use(http.get(`${API_BASE}/boards/:city`, () => new HttpResponse(null, { status: 500 })))
}

beforeEach(() => {
  withServerError()
  // The screen logs the failed request; the test output stays clean
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

it('shows an error message when the board cannot be loaded', async () => {
  render(<BoardScreen />)

  const error = await screen.findByRole('alert')
  expect(error).toHaveTextContent(/no hemos podido cargar el tablón/i)
})

it('offers to try again when the board cannot be loaded', async () => {
  render(<BoardScreen />)

  const tryAgainButton = await screen.findByRole('button', { name: /volver a intentarlo/i })
  expect(tryAgainButton).toBeEnabled()
})

it('does not show the list when the board cannot be loaded', async () => {
  render(<BoardScreen />)

  await screen.findByRole('alert')
  const board = screen.queryByRole('list', { name: /se busca en bilbao/i })
  expect(board).not.toBeInTheDocument()
})
```

`vi.restoreAllMocks()` y `server.resetHandlers()` ya están en el `afterEach` de `setupTests.ts`.
`API_BASE` sale de donde dice [api-mocks.md](api-mocks.md).

## Los tipos de fallo

Cada uno es una variante con nombre:

```ts
// La API responde con un error
function withServerError() {
  server.use(http.get(`${API_BASE}/boards/:city`, () => new HttpResponse(null, { status: 500 })))
}

// Lo que se pide no existe
function withNotFound() {
  server.use(http.get(`${API_BASE}/wanted/:id`, () => HttpResponse.json(notFoundMock, { status: 404 })))
}

// No hay conexión: la petición no llega a salir
function withNoConnection() {
  server.use(http.get(`${API_BASE}/boards/:city`, () => HttpResponse.error()))
}
```

## Cuando el fallo se arregla

Si la prueba comprueba que volver a intentarlo funciona, la primera respuesta falla y la segunda no. Va en su variante:

```tsx
function withServerErrorOnce() {
  server.use(
    http.get(`${API_BASE}/boards/:city`, () => new HttpResponse(null, { status: 500 }), { once: true }),
  )
}

it('loads the board when the user tries again', async () => {
  withServerErrorOnce()
  render(<BoardScreen />)

  await clickTryAgain()

  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  expect(board).toBeInTheDocument()
})
```

## Lo que se cuida

- **El error se localiza por su rol,** `alert`, y su texto se comprueba dentro.
- **Se comprueba también lo que deja de verse.**
- **No se comprueba que `console.error` se llamó o no.** Se calla para que la salida quede limpia, y nada más.
- **El error dice cómo arreglarlo.** Si la pantalla ofrece una salida, tiene su prueba.

## Resumen

| Paso | Qué se hace |
|---|---|
| El fallo | Una variante `with…()`, en el `beforeEach()` si es de todo el fichero |
| El ruido | `vi.spyOn(console, 'error')` con un comentario que diga por qué |
| Comprobar | El mensaje, la salida que se ofrece y lo que deja de verse |
