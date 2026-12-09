# `setupTests.ts`: la preparación de un recorrido

Monta la red simulada y los dobles del framework que comparten todas las pruebas de un recorrido. Es de ese recorrido, no global.

## La forma

```ts
// src/features/board/__tests__/setupTests.ts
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

**1. Cada fichero de prueba lo importa en su primera línea.** No se descubre solo. Va el primero porque sus dobles tienen que estar puestos antes de que se importe la pantalla.

```tsx
import './setupTests'
// o, si la prueba tiene variantes de red o mira la navegación:
import { navigation, server } from './setupTests'
```

**2. Una petición que nadie atiende hace fallar la prueba.** Ninguna llamada sale a una API de verdad, y una dirección mal escrita no falla en silencio.

**3. El estado de partida se pone en `beforeEach`.** Lo guardado en el dispositivo se vacía, los espías se limpian y el doble de la navegación vuelve a sus valores. Una prueba no hereda nada de la anterior.

**4. La limpieza va en `afterEach`, en ese orden.** Primero `cleanup()`, después la red y después los espías. El porqué está en [../setup/vitest-config.md](../setup/vitest-config.md).

**5. No lleva datos ni acciones.** Los datos están en `mocks.ts`, lo que responde la red en `handlers.ts` y las acciones en `helpers.ts`.

## Con varios ficheros de prueba

```
src/features/board/__tests__/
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
| Los dobles | Los de los módulos del framework, con su estado en `vi.hoisted()` |
| El ciclo | `beforeAll` arranca, `beforeEach` deja el estado de partida, `afterEach` limpia, `afterAll` cierra |
| Importar | En la primera línea de cada fichero de prueba |
| Una variante | Una función `with…()` en el fichero de prueba, como dice [api-mocks.md](api-mocks.md) |
