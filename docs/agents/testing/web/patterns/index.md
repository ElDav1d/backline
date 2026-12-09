# Los patrones

Formas ya resueltas de montar y de escribir una prueba de pantalla. Abre el que toca lo que vas a probar.

| Patrón | Qué resuelve | Estado |
|---|---|---|
| [api-mocks.md](api-mocks.md) | `mocks.ts`, `handlers.ts` y las variantes de red en funciones `with…()` | Escrito |
| [interaction-helpers.md](interaction-helpers.md) | `helpers.ts`: lo que hace la persona | Escrito |
| [test-initial-render.md](test-initial-render.md) | Lo que se ve al abrir la pantalla | Escrito |
| [test-error-state.md](test-error-state.md) | Lo que se ve cuando la API falla o no hay conexión | Escrito |
| [test-loading-state.md](test-loading-state.md) | Lo que se ve mientras se espera | Escrito |
| [test-filtering.md](test-filtering.md) | Cargar, filtrar y comprobar | Escrito |
| [test-navigation.md](test-navigation.md) | Enlaces y acciones que navegan | Escrito |
| [test-aria-validation.md](test-aria-validation.md) | Roles, errores de formulario y mensajes de estado | Escrito |
| [setup-tests-file.md](setup-tests-file.md) | `setupTests.ts`: la red simulada y los dobles del framework, por recorrido | Escrito |
| [next-mocks.md](next-mocks.md) | Los dobles de `next/navigation` | Escrito |
| [render.md](render.md) | Los escenarios de render: la pantalla con sesión y la página pública | Escrito |

No hay patrón de ordenación ni de texto emergente: ninguna pantalla del núcleo ordena una lista ni tiene texto emergente. Se añaden si aparece una.

## Dónde va cada cosa

| Qué | Dónde | Fichero |
|---|---|---|
| El ciclo de la red simulada | Por recorrido | `__tests__/setupTests.ts` |
| Los dobles de los módulos del framework | Por recorrido | `__tests__/setupTests.ts` |
| Lo que responde la red por defecto | Por recorrido | `__tests__/handlers.ts` |
| Los datos, tal como los da la API | Por recorrido | `__tests__/mocks.ts` |
| Las acciones de la persona | Por recorrido | `__tests__/helpers.ts` |
| Una variante de red de una prueba | En el fichero de esa prueba | Una función `with…()` |
| Los comparadores y lo que jsdom no trae | Global | La preparación global: [../setup/global-setup.md](../setup/global-setup.md) |

## La forma de una prueba

```tsx
// src/features/board/__tests__/Board.test.tsx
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

La red la atiende `handlers.ts` sin que la prueba haga nada. Qué monta ese `render` y qué escenario toca está en [render.md](render.md).
