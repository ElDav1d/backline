# Los dobles de Next

Una página de Next se pinta en una prueba fuera de Next: ni su enrutador ni su caché del servidor corren en jsdom. Lo dice su guía: lo que usa la navegación se prueba con dobles explícitos, y la navegación de verdad, de extremo a extremo.

## Qué se sustituye

Tres módulos de Next, enteros, en el `setupTests.ts` de la carpeta de la página o de la ruta. Cada uno, solo si lo usa.

### `next/navigation`, en las páginas que leen la dirección o navegan

| Lo que usa la página | Lo que da el doble |
|---|---|
| `useRouter()` | `push`, `replace` y `back`, que son espías |
| `usePathname()` | `navigation.pathname` |
| `useParams()` | `navigation.params` |
| `useSearchParams()` | `navigation.searchParams` |

El estado del doble es el objeto `navigation`, creado con `vi.hoisted()`. Su forma está en [setup-tests-file.md](setup-tests-file.md). Si una página usa algo de `next/navigation` que el doble no tiene, se añade ahí.

### `next/cache`, en las páginas públicas que piden su dato en el servidor

| Lo que usa el dato | Lo que da el doble |
|---|---|
| `cacheLife()` | Una función que no hace nada |

Fuera de Next, `cacheLife()` falla: solo funciona con la caché del servidor de Next encendida. Con el doble, la función que pide el dato corre entera y la red simulada la atiende. `'use cache'` no necesita doble: fuera de Next es una cadena de texto que no hace nada.

```ts
vi.mock('next/cache', () => ({ cacheLife: () => undefined }))
```

Si el dato usa otra función de `next/cache`, se añade al doble.

### `next/server`, en las rutas que esperan a la petición

| Lo que usa la ruta | Lo que da el doble |
|---|---|
| `connection()` | Una función que devuelve una promesa resuelta |

Fuera de una petición de Next, `connection()` falla. Es solo para la prueba de una ruta: [test-route.md](test-route.md).

## Qué no se sustituye

- **La página.** Se pinta la de verdad, con lo que lleva dentro.
- **`next/link`.** Pinta un enlace de verdad, y eso es justo lo que comprueba [test-navigation.md](test-navigation.md): su rol y su `href`.
- **Ningún módulo nuestro.** Ni un componente, ni un hook, ni el modelo, ni el papel de datos.
- **La red.** No es un doble de módulo: va con MSW.

## Darle una dirección a la página

Una página que pinta en el navegador, con sesión o sin ella, lee los parámetros de la dirección del doble. Se le dan antes de pintar, en la parte de preparar:

```tsx
import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('shows the filtered posts when the address already has a piece', async () => {
  // Arrange
  navigation.searchParams = new URLSearchParams('pieza=cabezal')
  render(<Page />)

  // Assert
  const pieceFilter = await screen.findByRole('searchbox', { name: /pieza/i })
  expect(pieceFilter).toHaveValue('cabezal')
})
```

Lo mismo con un parámetro de la ruta:

```tsx
navigation.params = { link: 'k3x9' }
render(<Page />)
```

`beforeEach` devuelve el doble a sus valores de partida, así que una prueba no hereda la dirección de la anterior.

Una página pública que pide su dato en el servidor no usa el doble: recibe los parámetros en sus propiedades, y la prueba se los pasa. Está en [render.md](render.md).

## Comprobar una navegación

Solo cuando es una acción que navega. Un enlace se comprueba por su `href`.

```tsx
await clickConfirm()

await waitFor(() => {
  expect(navigation.push).toHaveBeenCalledWith('/tratos/d1')
})
```

## Lo que esto no prueba

- **Que la navegación funcione de verdad:** que la dirección cambie en el navegador, que la página siguiente cargue o que el botón de atrás vuelva.
- **Que el dato de una página pública salga de la caché.**

Las dos cosas las ven las pruebas de extremo a extremo.

## Resumen

| Concepto | Cómo |
|---|---|
| Qué se sustituye | `next/navigation`, `next/cache` y `next/server`, enteros, en `setupTests.ts`, si la página los usa |
| El estado de la navegación | El objeto `navigation`, con `vi.hoisted()` |
| Una dirección con parámetros | Si la página pinta en el navegador, con sesión o sin ella, se le asigna a `navigation` antes de pintar. Si pide su dato en el servidor, va en las propiedades de `Page` |
| Una acción que navega | `expect(navigation.push).toHaveBeenCalledWith('…')` |
| La caché del servidor | `cacheLife()` no hace nada |
| Lo que no se toca | La página, `next/link`, la red y todo lo nuestro |
