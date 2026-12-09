# Los escenarios de render

Cómo se monta una pantalla en una prueba, según cómo le llegan los datos en producción.

## El `render` compartido

Las pruebas no importan `render` de Testing Library. Importan el del repositorio, que monta la pantalla dentro de lo que tiene alrededor en producción:

```tsx
import { render, screen, waitFor, within } from '@/testing/render'
```

La ruta de ese módulo es ilustrativa. Lo que monta:

| Qué | Cómo | Por qué |
|---|---|---|
| Los textos | Los de verdad, en castellano | Si falta un texto, lo pintado no coincide con la consulta y la prueba se rompe |
| La caché de datos | Una nueva en cada `render`, sin reintentos | Una prueba no ve los datos de otra. Con los reintentos por defecto, una prueba de error agota su tiempo |

El módulo vuelve a exportar lo demás de Testing Library, para que una prueba importe todo de un solo sitio.

## Qué escenario toca

| Escenario | Cómo le llega el dato en producción | Cómo se monta en la prueba |
|---|---|---|
| Pantalla con sesión | La pide la pantalla desde el navegador | `render(<BoardScreen />)`. Responde `handlers.ts` |
| Página pública | La ruta lo pide en el servidor y se lo pasa a la pantalla | `render(<WantedPublicScreen wanted={wantedMock} />)` |
| Con parámetros en la dirección | Los lee de la dirección | Se le dan al doble de la navegación antes de pintar |
| Las propiedades cambian | La ruta vuelve a pintar con otro dato | `rerender()` |

**Se usa el escenario que refleja cómo funciona la pantalla en producción.** No se mueve una petición al navegador para que la prueba sea más «pura», ni se pasa el dato por propiedades para esquivar una petición que la pantalla hace de verdad.

## Pantalla con sesión

La pantalla pide sus datos. La red simulada los sirve, y la prueba no hace nada más que pintar.

```tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, within } from '@/testing/render'
import { BoardScreen } from '../BoardScreen'

it('shows the wanted posts of the city when the board opens', async () => {
  render(<BoardScreen />)

  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(2)
})
```

## Página pública

La ruta es un componente de servidor asíncrono, y Vitest no puede pintarlo. Así que la ruta se queda fina: pide el dato y se lo pasa a la pantalla. La pantalla no es asíncrona, y se prueba dándole el dato.

```tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { WantedPublicScreen } from '../WantedPublicScreen'
import { wantedMock } from './mocks'

it('shows the piece and the deadline of the wanted post', async () => {
  render(<WantedPublicScreen wanted={wantedMock} />)

  const title = screen.getByRole('heading', { level: 1, name: /cabezal de bajo/i })
  expect(title).toBeInTheDocument()
})
```

**Pasar el dato por propiedades es lo mismo que hace el servidor en producción.** No es un atajo.

- **El dato tiene la forma que entrega la ruta,** y sale de `mocks.ts`.
- **La red simulada sigue en marcha.** Atiende lo que la pantalla pida después de pintar: una acción, una actualización.
- **Lo que esta prueba no cubre:** que la ruta pida bien el dato y que salga de caché. Eso lo ven la prueba de extremo a extremo sobre lo desplegado y la especificación de la página pública.

## Con parámetros en la dirección

Está en [next-mocks.md](next-mocks.md).

## Las propiedades cambian

```tsx
const { rerender } = render(<WantedPublicScreen wanted={wantedMock} />)

rerender(<WantedPublicScreen wanted={wantedClosedMock} />)

const closed = screen.getByRole('status')
expect(closed).toHaveTextContent(/ya tiene trato/i)
```

## Resumen

| Concepto | Regla |
|---|---|
| `render` | El compartido, nunca el de Testing Library |
| Lo que monta | Los textos de verdad y una caché de datos nueva, sin reintentos |
| Pantalla con sesión | Se pinta sin datos. Responde la red simulada |
| Página pública | Se pinta con el dato por propiedades. La ruta, asíncrona y fina, no se prueba aquí |
| Qué escenario | El que refleja producción |

Fuentes, leídas el 8 de diciembre de 2026: [la guía de Next.js para Vitest](https://nextjs.org/docs/app/guides/testing/vitest) y [la guía de pruebas de TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/testing).
