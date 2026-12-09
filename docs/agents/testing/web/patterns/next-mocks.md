# Los dobles del framework

El enrutador de Next.js no corre en jsdom. Lo dice su guía: lo que usa la navegación se prueba con dobles explícitos, y la navegación de verdad, de extremo a extremo.

## Qué se sustituye

Solo `next/navigation`, entero, en el `setupTests.ts` del recorrido:

| Lo que usa la pantalla | Lo que da el doble |
|---|---|
| `useRouter()` | `push`, `replace` y `back`, que son espías |
| `usePathname()` | `navigation.pathname` |
| `useParams()` | `navigation.params` |
| `useSearchParams()` | `navigation.searchParams` |

El estado del doble es el objeto `navigation`, creado con `vi.hoisted()`. Su forma está en [setup-tests-file.md](setup-tests-file.md). Si una pantalla usa algo de `next/navigation` que el doble no tiene, se añade ahí.

## Qué no se sustituye

- **`next/link`.** Pinta un enlace de verdad, y eso es justo lo que comprueba [test-navigation.md](test-navigation.md): su rol y su `href`.
- **Ningún módulo nuestro.** Ni un componente, ni un hook, ni el modelo, ni el papel de datos.
- **La red.** No es un doble de módulo: va con MSW.

## Darle una dirección a la pantalla

La pantalla lee los parámetros de la dirección del doble. Se le dan antes de pintar, en la parte de preparar:

```tsx
import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { BoardScreen } from '../BoardScreen'

it('shows the filtered posts when the address already has a piece', async () => {
  // Arrange
  navigation.searchParams = new URLSearchParams('pieza=cabezal')
  render(<BoardScreen />)

  // Assert
  const pieceFilter = await screen.findByRole('searchbox', { name: /pieza/i })
  expect(pieceFilter).toHaveValue('cabezal')
})
```

Lo mismo con un parámetro de la ruta:

```tsx
navigation.params = { id: 'w1' }
render(<WantedScreen />)
```

`beforeEach` devuelve el doble a sus valores de partida, así que una prueba no hereda la dirección de la anterior.

## Comprobar una navegación

Solo cuando es una acción que navega. Un enlace se comprueba por su `href`.

```tsx
await clickConfirm()

await waitFor(() => {
  expect(navigation.push).toHaveBeenCalledWith('/tratos/d1')
})
```

## Lo que esto no prueba

Que la navegación funcione de verdad: que la dirección cambie en el navegador, que la página siguiente cargue o que el botón de atrás vuelva. Eso lo ven las pruebas de extremo a extremo.

## Resumen

| Concepto | Cómo |
|---|---|
| Qué se sustituye | `next/navigation`, entero, en `setupTests.ts` |
| Su estado | El objeto `navigation`, con `vi.hoisted()` |
| Una dirección con parámetros | Se le asigna a `navigation` antes de pintar |
| Una acción que navega | `expect(navigation.push).toHaveBeenCalledWith('…')` |
| Lo que no se toca | `next/link`, la red y todo lo nuestro |
