# Prueba tipo: filtrar

Va en `{Pantalla}.FilterBy{Qué}.test.tsx`.

## La forma: cargar, filtrar y comprobar

```
1. Cargar:    pintar y esperar a que estén los datos de partida
2. Filtrar:   la persona escribe o elige
3. Comprobar: lo que queda a la vista
```

```tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@/testing/render'
import { BoardScreen } from '../BoardScreen'
import { typeInPieceFilter } from './helpers'

it('shows only the matching posts when the user types a piece', async () => {
  // 1. Cargar
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const allPosts = within(board).getAllByRole('listitem')
  expect(allPosts).toHaveLength(2)

  // 2. Filtrar
  await typeInPieceFilter('cabezal')

  // 3. Comprobar
  await waitFor(() => {
    const matchingPosts = within(board).getAllByRole('listitem')
    expect(matchingPosts).toHaveLength(1)
  })
})
```

Comprobar los datos de partida antes de filtrar no es un adorno. Sin ese paso, una lista que ya llega con un solo elemento haría pasar la prueba sin que el filtro haga nada.

## Las variantes de siempre

**Nada coincide:**

```tsx
it('shows a notice when no post matches', async () => {
  render(<BoardScreen />)
  await screen.findByRole('list', { name: /se busca en bilbao/i })

  // "zzzz" matches no piece in boardMock
  await typeInPieceFilter('zzzz')

  const noMatches = await screen.findByRole('status')
  expect(noMatches).toHaveTextContent(/ningún se busca coincide/i)
})
```

**Se borra el filtro:**

```tsx
it('shows all the posts again when the user clears the filter', async () => {
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  await typeInPieceFilter('cabezal')

  await typeInPieceFilter('')

  await waitFor(() => {
    const posts = within(board).getAllByRole('listitem')
    expect(posts).toHaveLength(2)
  })
})
```

**Dos filtros a la vez:**

```tsx
it('keeps the city when the user filters by piece', async () => {
  render(<BoardScreen />)
  await typeInCityFilter('Bilbao')

  await typeInPieceFilter('cabezal')

  const cityFilter = screen.getByRole('searchbox', { name: /ciudad/i })
  expect(cityFilter).toHaveValue('Bilbao')
})
```

## El filtro que viene en la dirección

Qué se está mirando y con qué filtros vive en la dirección. Así que hay una prueba más: la persona llega con el filtro ya puesto, por un enlace o al recargar, y ve su búsqueda restaurada.

```tsx
it('shows the filtered posts when the address already has a piece', async () => {
  // Arrange
  navigation.searchParams = new URLSearchParams('pieza=cabezal')
  render(<BoardScreen />)

  const pieceFilter = await screen.findByRole('searchbox', { name: /pieza/i })
  expect(pieceFilter).toHaveValue('cabezal')
  const board = screen.getByRole('list', { name: /se busca en bilbao/i })
  const bassHead = within(board).getByText('Cabezal de bajo')
  expect(bassHead).toBeInTheDocument()
  const drumKit = within(board).queryByText('Base de batería')
  expect(drumKit).not.toBeInTheDocument()
})
```

`navigation` es el doble de la navegación, y sale de `./setupTests`. Está en [next-mocks.md](next-mocks.md).

## Lo que no se comprueba aquí

Ni cuántas llamadas se hacen a la API ni con qué parámetros. El motivo está en [../philosophy.md](../philosophy.md). Si el filtro lo aplica la API, la variante de red devuelve una cosa u otra según lo que se pida, y la prueba mira lo que se ve.

## Resumen

| Paso | Cómo | Ejemplo |
|---|---|---|
| Cargar | Pintar, y comprobar los datos de partida | `expect(allPosts).toHaveLength(2)` |
| Filtrar | Un helper | `await typeInPieceFilter('cabezal')` |
| Comprobar | Lo que queda a la vista | `expect(matchingPosts).toHaveLength(1)` |
| Restaurar | La pantalla llega con el filtro en la dirección | El campo tiene su valor y la lista está filtrada |
