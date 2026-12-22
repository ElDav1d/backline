# `setupTests.ts`: la preparación de las pruebas de una página

Monta la red simulada y los dobles de Next que comparten todas las pruebas de una página. Hay uno en cada `__tests__/`, y es de esa página, no global.

## La forma

```ts
// app/tablon/[city]/__tests__/setupTests.ts
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { handlers } from './handlers'

export const server = setupServer(...handlers)

export const navigation = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  pathname: '/tablon/bilbao',
  params: { city: 'bilbao' } as Record<string, string>,
  searchParams: new URLSearchParams(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: navigation.push, replace: navigation.replace, back: navigation.back }),
  usePathname: () => navigation.pathname,
  useParams: () => navigation.params,
  useSearchParams: () => navigation.searchParams,
}))

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  navigation.pathname = '/tablon/bilbao'
  navigation.params = { city: 'bilbao' }
  navigation.searchParams = new URLSearchParams()
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.restoreAllMocks()
})

afterAll(() => server.close())
```

## Las reglas

**1. Cada fichero de prueba lo importa en su primera línea.** No se descubre solo. Va el primero porque sus dobles tienen que estar puestos antes de que se importe la página.

```tsx
import './setupTests'
// o, si la prueba tiene variantes de red o mira la navegación:
import { navigation, server } from './setupTests'
```

**2. Una petición que nadie atiende hace fallar la prueba.** Ninguna llamada sale a una API de verdad, y una dirección mal escrita no falla en silencio.

**3. El estado de partida se pone en `beforeEach`.** Lo guardado en el dispositivo se vacía, los espías se limpian y el doble de la navegación vuelve a sus valores. Una prueba no hereda nada de la anterior.

**4. La limpieza va en `afterEach`, en ese orden.** Primero `cleanup()`, después la red y después los espías. El porqué está en [../setup/vitest-config.md](../setup/vitest-config.md).

**5. No lleva datos ni acciones.** Los datos están en `mocks.ts`, lo que responde la red en `handlers.ts` y las acciones en `helpers.ts`.

**6. Solo lleva los dobles que usa la página.** Una página que no lee la dirección ni navega no lleva el de `next/navigation`.

## Una página pública, que pide su dato en el servidor

La página pide su dato en el servidor, que llama a la API directamente. Una página fuera de `(session)` que pinta en el navegador, como `/sign-in`, no es este caso: lleva el `setupTests.ts` de arriba. Su `setupTests.ts` lleva dos cosas más, y casi nunca el doble de la navegación, porque los parámetros le llegan por propiedades:

```ts
// app/se-busca/[id]/__tests__/setupTests.ts
vi.stubEnv('API_URL', 'http://api.test')

vi.mock('next/cache', () => ({ cacheLife: () => undefined }))
```

- **`API_URL`** es la dirección de la API que usa el servidor. `handlers.ts` responde en ella: `http.get('http://api.test/wanted/:id', …)`.
- **Los dobles de `next/navigation`, `next/cache` y `next/server`** están en [next-mocks.md](next-mocks.md).

Cómo se pinta la página está en [render.md](render.md).

## Con varios ficheros de prueba

```
app/tablon/[city]/__tests__/
├── setupTests.ts                  ← compartido
├── handlers.ts
├── mocks.ts
├── helpers.ts
├── Board.test.tsx                 ← import './setupTests'
├── Board.FilterByPiece.test.tsx   ← import './setupTests'
└── Board.ErrorHandling.test.tsx   ← import { server } from './setupTests', y sus with…()
```

Cada fichero corre aislado, así que cada uno arranca y cierra su red simulada.

## Resumen

| Paso | Qué se hace |
|---|---|
| Crear | `handlers.ts`, y `setupTests.ts` con `setupServer(...handlers)` |
| Los dobles | Los de los módulos de Next que usa la página, con su estado en `vi.hoisted()` |
| El ciclo | `beforeAll` arranca, `beforeEach` deja el estado de partida, `afterEach` limpia, `afterAll` cierra |
| Importar | En la primera línea de cada fichero de prueba |
| Una variante | Una función `with…()` en el fichero de prueba, como dice [api-mocks.md](api-mocks.md) |
