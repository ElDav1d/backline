# Los datos de la API y la red simulada

Dos ficheros que trabajan juntos, `mocks.ts` con los datos y `handlers.ts` con lo que responde la red, y las variantes de red de una prueba.

```
app/<ruta>/__tests__/
├── mocks.ts      ← los datos, tal como los da la API
└── handlers.ts   ← lo que responde cada dirección, con los datos de mocks.ts
```

Si `mocks.ts` crece, pasa a ser una carpeta `mocks/`.

Cada `__tests__/` lleva los suyos y no importa los de otro, aunque se repitan. La excepción, un dato grande que copian muchas carpetas, está en [../file-organization/index.md](../file-organization/index.md#cada-carpeta-de-pruebas-se-basta-sola).

## `handlers.ts`: lo que responde la red por defecto

```ts
// app/tablon/[city]/__tests__/handlers.ts
import { http, HttpResponse } from 'msw'
import { boardMock, wantedMock } from './mocks'

// API_BASE: de la misma fuente que usa producción, no escrita aquí

export const handlers = [
  http.get(`${API_BASE}/boards/:city`, () => HttpResponse.json(boardMock)),
  http.get(`${API_BASE}/wanted/:id`, () => HttpResponse.json(wantedMock)),
]
```

Las reglas:

1. **La base de la dirección sale de la misma fuente que usa producción.** Es una variable de entorno, como dice [../setup/vitest-config.md](../setup/vitest-config.md). El resto de la ruta se escribe a mano. Una página pública llama a la API desde el servidor, en otra dirección: está en [render.md](render.md).
2. **Un handler por dirección,** agrupados por recurso.
3. **Los datos vienen de `mocks.ts`,** nunca escritos dentro del handler.
4. **Se responde con `HttpResponse.json()`,** que es la de MSW.
5. **Un fallo se simula con `new HttpResponse(null, { status: 500 })`.**

## `mocks.ts`: los datos, tal como los da la API

Contiene las respuestas tal como las devuelve la API de verdad. **No importa constantes del dominio.**

```ts
// app/tablon/[city]/__tests__/mocks.ts
import type { components } from '@/shared/api/schema'

type Board = components['schemas']['Board']
type WantedSummary = components['schemas']['WantedSummary']

export const wantedSummaryMock = {
  id: 'w1',
  piece: 'Cabezal de bajo',
  city: 'Bilbao',
  gig_date: '2026-12-19',
  deadline: '2026-12-16T18:00:00Z',
  status: 'open',
} satisfies WantedSummary

export const wantedSummaryMock2 = {
  id: 'w2',
  piece: 'Base de batería',
  city: 'Bilbao',
  gig_date: '2026-12-20',
  deadline: '2026-12-17T18:00:00Z',
  status: 'open',
} satisfies WantedSummary

export const boardMock = {
  city: 'Bilbao',
  posts: [wantedSummaryMock, wantedSummaryMock2],
} satisfies Board

export const boardEmptyMock = {
  city: 'Bilbao',
  posts: [],
} satisfies Board
```

Los nombres de los tipos y de los campos de este ejemplo, y de dónde se importan, son ilustrativos: los fija el contrato.

### Las reglas

**1. La misma forma que la API de verdad.** Cada dato se tipa con el tipo generado del contrato, con `satisfies`. Si el contrato cambia y el dato no, falla la compilación. No se simplifica la forma, ni se quita un campo «porque la página no lo usa».

```ts
// ✅ La forma del contrato
export const boardMock = { city: 'Bilbao', posts: [wantedSummaryMock] } satisfies Board

// ❌ Una forma simplificada
export const boardMock = { items: [wantedSummaryMock] }
```

**2. Valores escritos a mano.** Ni una dirección montada con una constante, ni un valor leído del código. Es la regla de [../style-rules/hardcoded-values.md](../style-rules/hardcoded-values.md).

**3. El valor que manda la API, no el nombre que le da el código.** Si un campo es una enumeración, el dato lleva el valor que viaja por la red. Un dato con otro valor pasa las comprobaciones de pintado y falla sin avisar en la lógica que compara.

```ts
// ❌ Da verdes falsos: la API no manda esto
{ status: 'OPEN' }

// ✅ Lo que manda la API
{ status: 'open' }
```

**4. Los datos incluyen lo que la página no debe enseñar.** Cuando la API devuelve todos los elementos y marca cuáles cuentan, el dato trae también los que no. Un dato que solo modela el caso feliz no puede destapar el fallo de pintar lo que había que filtrar.

```ts
// ✅ La respuesta elegida y las que no: así se ve si la página las distingue
export const repliesMock = [
  { id: 'r1', supplier: 'Local de ensayo Ejemplo', chosen: true },
  { id: 'r2', supplier: 'Otro local', chosen: false },
]
```

Un constructor de datos acepta desde el principio un parámetro para ese caso. No se añade después.

**5. Nombres que dicen qué son.**

```ts
// ✅
export const wantedSummaryMock = { ... } // un elemento
export const boardMock = { ... } // la lista
export const boardEmptyMock = { ... } // la lista vacía
export const notFoundMock = { detail: 'Not found' } // un error

// ❌
export const data1 = { ... }
export const m1 = { ... }
```

## Las variantes de red: funciones `with…()`

Cuando una prueba necesita que la red responda otra cosa, esa variante **va siempre en una función con nombre,** `with{Estado}()`.

**Nunca se escribe `server.use()` dentro de un `it()`.**

Por qué:

- La prueba se lee mejor: dice en qué estado está el servidor, no cómo se monta.
- El código de MSW de cada variante vive en un solo sitio.
- Si cambia la dirección o la forma de la respuesta, se toca un solo sitio.

### El nombre

`with` y el estado de los datos:

```ts
withPosts() // el tablón con anuncios
withEmptyBoard() // el tablón vacío
withServerError() // la API responde 500
withExpiredDeadline() // un «se busca» con la fecha límite pasada
```

### Dónde van

Al principio del fichero de prueba, después de los `import` y antes de los `it()`. Son locales a ese fichero.

No van en `helpers.ts`, que es solo de acciones de la persona, ni en `handlers.ts`, que es lo que responde la red por defecto.

### Un ejemplo

```tsx
// app/tablon/[city]/__tests__/Board.ErrorHandling.test.tsx
import { server } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { http, HttpResponse } from 'msw'
import Page from '../page'
import { boardEmptyMock } from './mocks'

// ✅ Las variantes, con nombre
function withServerError() {
  server.use(http.get(`${API_BASE}/boards/:city`, () => new HttpResponse(null, { status: 500 })))
}

function withEmptyBoard() {
  server.use(http.get(`${API_BASE}/boards/:city`, () => HttpResponse.json(boardEmptyMock)))
}

// ✅ La prueba dice en qué estado está el servidor
it('shows an error message when the board cannot be loaded', async () => {
  withServerError()
  render(<Page />)

  const error = await screen.findByRole('alert')
  expect(error).toHaveTextContent(/no hemos podido cargar el tablón/i)
})

// ❌ Mal: server.use() dentro de la prueba
it('shows a notice when the city has no posts', async () => {
  server.use(http.get(`${API_BASE}/boards/:city`, () => HttpResponse.json(boardEmptyMock)))
  render(<Page />)
  // ...
})
```

Qué monta ese `render` está en [render.md](render.md).

## Resumen

| Regla | Clave |
|---|---|
| `handlers.ts` | Un handler por dirección, con los datos de `mocks.ts` |
| `mocks.ts` | La forma del contrato, tipada con `satisfies` |
| Valores | Escritos a mano, y los que manda la API |
| El caso que no es feliz | Los datos traen también lo que la página no debe enseñar |
| Nombres | `wantedSummaryMock`, `boardMock`, `boardEmptyMock` |
| Variantes de red | En funciones `with…()`, locales al fichero. Nunca `server.use()` dentro de un `it()` |
