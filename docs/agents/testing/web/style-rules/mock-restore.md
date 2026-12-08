# Espías, dobles y limpieza

Regla 10: qué se sustituye en una prueba y cómo se deja todo como estaba.

## El principio

**Lo que una prueba monta, lo desmonta al acabar.** Una prueba no puede depender de lo que dejó la anterior.

```tsx
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})
```

- `beforeEach()` crea los espías.
- `afterEach()` los restaura.

## Qué se sustituye y qué no

Sale de la frontera de [../philosophy.md](../philosophy.md):

| Qué | Cómo |
|---|---|
| La red | Con MSW. Nunca con un espía sobre `fetch`, ni sustituyendo el cliente de la API o un hook de datos |
| Un módulo del framework que toca la navegación o el entorno | Con `vi.mock()`, entero. Cuáles y cómo, en [../patterns/next-mocks.md](../patterns/next-mocks.md) |
| Una función del navegador que hace ruido o deja rastro: `console.error`, lo guardado en el dispositivo | Con `vi.spyOn()` |
| El reloj | Con el reloj simulado de Vitest |
| Un módulo nuestro: un componente, un hook, el modelo, el papel de datos | No se sustituye nunca |

## `vi.spyOn()`

Espiar sin cambiar el comportamiento:

```tsx
const setItem = vi.spyOn(Storage.prototype, 'setItem')
await clickDarkTheme()
expect(setItem).toHaveBeenCalledWith('theme', 'dark')
```

Espiar y callar:

```tsx
// The screen logs the failed request; the test output stays clean
vi.spyOn(console, 'error').mockImplementation(() => {})
```

## `vi.mock()` y `vi.hoisted()`

`vi.mock()` sustituye un módulo entero, y Vitest lo sube al principio del fichero, antes de los `import`. Si el doble necesita una variable del propio fichero, esa variable se crea con `vi.hoisted()`:

```tsx
const navigation = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: navigation.push }),
}))
```

| Cuál | Cuándo |
|---|---|
| `vi.mock()` | Para sustituir un módulo entero del framework |
| `vi.spyOn()` | Para espiar una función concreta |

## `vi.restoreAllMocks()`

Va en `afterEach()`, siempre. Sin él, un espía se queda puesto para la prueba siguiente:

```tsx
// ❌ El problema
it('first', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

it('second', () => {
  console.error('message') // sigue callado desde la primera
})

// ✅ La solución
afterEach(() => {
  vi.restoreAllMocks()
})
```

## El ciclo de la red simulada

El servidor de MSW tiene su propio ciclo, y vive en el fichero de preparación de las pruebas:

```tsx
const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.restoreAllMocks()
})

afterAll(() => server.close())
```

El fichero entero, y por qué `cleanup()` va primero, está en [../patterns/setup-tests-file.md](../patterns/setup-tests-file.md).

- **`server.listen()`** arranca el interceptor antes de todas las pruebas del fichero. Una petición que nadie atiende hace fallar la prueba: ninguna llamada sale a una API de verdad.
- **`server.resetHandlers()`** quita, al acabar cada prueba, las variantes que esa prueba añadió.
- **`server.close()`** suelta el interceptor al terminar.

Una variante de red para una sola prueba no se escribe dentro del `it()`. Va en una función con nombre, como `withServerError()`. El detalle está en [../patterns/api-mocks.md](../patterns/api-mocks.md).

## Qué se restablece en cada prueba

| Estado | Cómo |
|---|---|
| Las variantes de red | `server.resetHandlers()` en `afterEach` |
| Los espías y los dobles | `vi.restoreAllMocks()` en `afterEach` |
| Lo guardado en el dispositivo | Se vacía en `beforeEach` |
| El reloj simulado | Se devuelve al real en `afterEach` |
| La caché de datos | Cada prueba empieza con una vacía. La monta el `render` compartido: [../patterns/render.md](../patterns/render.md) |
| Un doble de un módulo del framework con estado | En `beforeEach` se le dan sus valores de partida |

## Resumen

| Concepto | Función | Para qué |
|---|---|---|
| Espiar | `vi.spyOn()` | Una función concreta del navegador |
| Sustituir un módulo | `vi.mock()`, con `vi.hoisted()` | Solo un módulo del framework |
| Restaurar | `vi.restoreAllMocks()` | Siempre, en `afterEach` |
| La red | `server.listen`, `server.resetHandlers`, `server.close` | El ciclo de MSW |
| Lo nuestro | Nada | No se sustituye nunca |
