# Los patrones

Formas ya resueltas de montar y de escribir la prueba de una página. Abre el que toca lo que vas a probar.

**Los ejemplos son ilustrativos.** Muchos usan un tablón por ciudad, en `app/tablon/[city]/`, que pide sus datos en el navegador, para poder enseñar la espera, los errores y el filtro. El tablón de verdad será una página pública: el día que se haga, se pinta como dice [render.md](render.md).

| Patrón | Qué resuelve | Estado |
|---|---|---|
| [api-mocks.md](api-mocks.md) | `mocks.ts`, `handlers.ts` y las variantes de red en funciones `with…()` | Escrito |
| [interaction-helpers.md](interaction-helpers.md) | `helpers.ts`: lo que hace la persona | Escrito |
| [test-initial-render.md](test-initial-render.md) | Lo que se ve al abrir la página | Escrito |
| [test-error-state.md](test-error-state.md) | Lo que se ve cuando la API falla o no hay conexión | Escrito |
| [test-loading-state.md](test-loading-state.md) | Lo que se ve mientras se espera | Escrito |
| [test-filtering.md](test-filtering.md) | Cargar, filtrar y comprobar | Escrito |
| [test-navigation.md](test-navigation.md) | Enlaces y acciones que navegan | Escrito |
| [test-aria-validation.md](test-aria-validation.md) | Roles, errores de formulario y mensajes de estado | Escrito |
| [setup-tests-file.md](setup-tests-file.md) | `setupTests.ts`: la red simulada y los dobles de Next, en cada `__tests__/` | Escrito |
| [next-mocks.md](next-mocks.md) | Los dobles de `next/navigation`, `next/cache` y `next/server` | Escrito |
| [test-route.md](test-route.md) | Cómo se prueba una ruta: la petición, lo que se mira en la respuesta y cómo se mira una imagen | Escrito |
| [render.md](render.md) | Cómo se pinta una página: la que pinta en el navegador, la pública que pide su dato en el servidor y la que lee parámetros de la dirección | Escrito |

No hay patrón de ordenación ni de texto emergente: ninguna página del núcleo ordena una lista ni tiene texto emergente. Se añaden si aparece una.

## Dónde va cada cosa

| Qué | Dónde | Fichero |
|---|---|---|
| El ciclo de la red simulada | Por página | `__tests__/setupTests.ts` |
| Los dobles de los módulos de Next | Por página | `__tests__/setupTests.ts` |
| Lo que responde la red por defecto | Por página | `__tests__/handlers.ts` |
| Los datos, tal como los da la API | Por página | `__tests__/mocks.ts` |
| Las acciones de la persona | Por página | `__tests__/helpers.ts` |
| Una variante de red de una prueba | En el fichero de esa prueba | Una función `with…()` |
| Los comparadores y lo que jsdom no trae | Global | La preparación global: [../setup/global-setup.md](../setup/global-setup.md) |

## La forma de una prueba

```tsx
// app/tablon/[city]/__tests__/Board.test.tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, within } from '@/testing/render'
import Page from '../page'

it('shows the wanted posts of the city when the board opens', async () => {
  render(<Page />)

  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(2)
})
```

La prueba pinta la página de su carpeta, nunca un componente interno. La red la atiende `handlers.ts` sin que la prueba haga nada. Qué monta ese `render`, y cómo se pinta cada tipo de página, está en [render.md](render.md).
