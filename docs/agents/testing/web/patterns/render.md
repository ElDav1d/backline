# Cómo se pinta una página

Una prueba pinta la página de su carpeta, `import Page from '../page'`, y nunca un componente interno. Cómo se pinta depende de cómo le llega el dato en producción.

## El `render` compartido

Las pruebas no importan `render` de Testing Library. Importan el del repositorio, que monta la página dentro de lo que tiene alrededor en producción:

```tsx
import { render, screen, waitFor, within } from '@/testing/render'
```

Lo que monta:

| Qué | Cómo | Por qué |
|---|---|---|
| Los textos | Los de verdad, en castellano | Si falta un texto, lo pintado no coincide con la consulta y la prueba se rompe |
| La caché de datos | Una nueva en cada `render`, sin reintentos | Una prueba no ve los datos de otra. Con los reintentos por defecto, una prueba de error agota su tiempo |

El módulo vuelve a exportar lo demás de Testing Library, para que una prueba importe todo de un solo sitio.

La página se pinta entera, con lo que lleva dentro: `BrowserOnly`, `Suspense` o su propia caché de datos. La prueba no los quita ni los sustituye.

## Qué caso toca

| La página | Cómo le llega el dato en producción | Cómo se pinta en la prueba |
|---|---|---|
| Pinta en el navegador, con sesión o sin ella | Lo pide en el navegador | `render(<Page />)`. Responde `handlers.ts` |
| Pública y asíncrona | Lo pide en el servidor, antes de pintar | `render(await Page())`. Responde `handlers.ts`, en la dirección de la API que usa el servidor |
| Lee los parámetros de su dirección | Si pinta en el navegador, de `useParams()` o `useSearchParams()`. Si pide su dato en el servidor, de sus propiedades `params` y `searchParams` | Si pinta en el navegador, se le dan al doble de la navegación antes de pintar. Si pide su dato en el servidor, se le pasan a `Page` |

**Lo que decide el caso es dónde se pide el dato, no si hay sesión.** `/sign-in` y `/hojas/nueva` están fuera de `(session)`, pero pintan en el navegador y leen la dirección con `useSearchParams()`: se pintan como una página con sesión.

**Se pinta como funciona la página en producción.** No se mueve una petición al navegador para que la prueba sea más «pura», ni se esquiva una petición que la página hace de verdad.

## Una página que pinta en el navegador

Con sesión o sin ella. La página pide sus datos en el navegador. La red simulada los sirve, y la prueba no hace nada más que pintar.

```tsx
// app/(session)/hojas/[link]/__tests__/GigSheet.Detail.test.tsx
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
```

El enlace de la hoja lo lee la página de la dirección. Su valor de partida lo pone `setupTests.ts`, en el doble de la navegación.

## Una página pública

La página es una función asíncrona: pide el dato en el servidor y devuelve lo que se pinta. Vitest no pinta un componente asíncrono, pero la prueba no lo necesita: **espera a la página y pinta lo que devuelve.**

La carpeta del ejemplo es ilustrativa: la página pública del «se busca» no existe todavía.

```tsx
// app/se-busca/[id]/__tests__/Wanted.Detail.test.tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('shows the piece and the deadline of the wanted post', async () => {
  render(await Page({ params: Promise.resolve({ id: 'w1' }) }))

  const title = screen.getByRole('heading', { level: 1, name: /cabezal de bajo/i })
  expect(title).toBeInTheDocument()
})
```

- **El dato lo pide la página de verdad.** La red simulada lo sirve desde `handlers.ts`, como en una página que pinta en el navegador.
- **El servidor de la web llama a la API directamente,** no por `/api/…`. Así que el `setupTests.ts` de su carpeta le da una dirección a la API, con `vi.stubEnv('API_URL', 'http://api.test')`, y `handlers.ts` responde en ella: `http.get('http://api.test/wanted/:id', …)`.
- **La caché del servidor no corre fuera de Next.** `cacheLife()` falla en una prueba, así que `next/cache` lleva su doble. Está en [next-mocks.md](next-mocks.md).
- **Lo que devuelve la página no puede llevar otro componente asíncrono dentro.** Por eso la página pide el dato y lo que pinta no es asíncrono, como dice `docs/agents/web.md`.
- **Lo que esta prueba no cubre:** que el dato salga de la caché y que Next pinte la página en el servidor. Eso lo ven la prueba de extremo a extremo sobre lo desplegado y la especificación de la página pública.

## Una página que lee los parámetros de su dirección

**Si pinta en el navegador,** con sesión o sin ella, la página los lee con `useParams()` o `useSearchParams()`. Se le dan al doble de la navegación antes de pintar:

```tsx
navigation.params = { link: 'k3x9' }
navigation.searchParams = new URLSearchParams('identificado=1')
render(<Page />)
```

**Si pide su dato en el servidor,** la página los recibe en sus propiedades `params` y `searchParams`, que en Next son promesas. Se le pasan al esperarla:

```tsx
render(await Page({ params: Promise.resolve({ id: 'w1' }) }))
```

El doble de la navegación y sus valores de partida están en [next-mocks.md](next-mocks.md).

## Resumen

| Concepto | Regla |
|---|---|
| Qué se pinta | La página de la carpeta: `import Page from '../page'`. Nunca un componente interno |
| `render` | El compartido, nunca el de Testing Library |
| Lo que monta | Los textos de verdad y una caché de datos nueva, sin reintentos |
| Página que pinta en el navegador, con sesión o sin ella | `render(<Page />)`. Responde la red simulada |
| Página pública, que pide su dato en el servidor | `render(await Page())`. Responde la red simulada, en la dirección de la API que usa el servidor, y `next/cache` lleva su doble |
| Los parámetros de la dirección | Si pinta en el navegador, en el doble de la navegación. Si pide su dato en el servidor, en las propiedades de `Page` |
| Qué decide el caso | Dónde se pide el dato, no si hay sesión |
| Qué caso | El que refleja producción |

Fuentes, leídas el 19 de diciembre de 2026: la guía de Next 16 sobre cómo se ordena `app/` y la de Vitest, en `apps/web/node_modules/next/dist/docs/app/`, y [la guía de pruebas de TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/testing).
