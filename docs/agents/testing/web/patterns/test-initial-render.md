# Prueba tipo: el primer pintado

Lo que la persona ve al abrir la página. Es la prueba principal, `{RouteName}.test.tsx`.

## Qué comprueba

- La estructura base: el título y las secciones.
- Que los datos han llegado y se enseñan.
- Los controles que tiene delante: filtros, acciones.

## La forma

```tsx
it('shows the title of the gig sheet when it opens', async () => {
  // Arrange
  render(<Page />)

  // Assert
  const title = await screen.findByRole('heading', { level: 1, name: /hoja del concierto/i })
  expect(title).toBeInTheDocument()
})
```

No hay parte de actuar: la acción es abrir la página.

## Un ejemplo completo

```tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, within } from '@/testing/render'
import Page from '../page'

it('shows the pieces of the gig sheet when it opens', async () => {
  render(<Page />)

  const pieces = await screen.findByRole('list', { name: /piezas del concierto/i })
  const pieceItems = within(pieces).getAllByRole('listitem')
  expect(pieceItems).toHaveLength(3)
})

it('shows a piece with its name, its specs and who provides it', async () => {
  render(<Page />)

  const piece = await screen.findByRole('listitem', { name: /cabezal de bajo/i })
  const power = within(piece).getByText('500 W')
  expect(power).toBeInTheDocument()
  const provider = within(piece).getByText('La pone Los Ejemplo')
  expect(provider).toBeInTheDocument()
})

it('shows the action to share the gig sheet', async () => {
  render(<Page />)

  const shareButton = await screen.findByRole('button', { name: /compartir/i })
  expect(shareButton).toBeEnabled()
})
```

## Lo que se cuida

- **La puerta de carga es por rol y nombre.** El primer `findByRole` de cada prueba espera a que la página haya pintado. Nunca es un `findByText`.
- **El número de elementos se escribe a mano.** Sale de lo que hay en `mocks.ts`, y se comprueba con un valor exacto, no con «más de uno».
- **Cada comportamiento, en su prueba.** El título, la lista y las acciones son comprobaciones distintas.

## Resumen

| Parte de la página | Qué se comprueba |
|---|---|
| El título | El encabezado de nivel 1, con su nombre |
| El contenido | La lista con su nombre accesible, y cuántos elementos tiene |
| Un elemento | Sus datos, acotados al elemento |
| Los controles | Que están y se pueden usar |
