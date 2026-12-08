# La preparación global

Un solo fichero, que corre antes de cada fichero de prueba. Lleva lo que necesitan **todas** las pruebas, y nada de un recorrido concreto.

## Qué lleva

| Qué | Para qué |
|---|---|
| Los comparadores de Testing Library | `toBeInTheDocument()`, `toHaveAccessibleName()` y los demás |
| Lo que jsdom no trae y el producto usa | `matchMedia`, que el tema lee al arrancar para seguir la preferencia del dispositivo |

```ts
import '@testing-library/jest-dom/vitest'
```

Con esa línea están los comparadores. Lo que jsdom no trae se añade cuando una pantalla lo necesita, no antes.

## Qué no lleva

| Qué | Dónde va |
|---|---|
| La red simulada | En el `setupTests.ts` de cada recorrido |
| Los dobles de los módulos del framework | En el `setupTests.ts` de cada recorrido |
| Los datos de un recorrido | En su `mocks.ts` |
| La zona horaria | En la configuración de Vitest, antes de que arranque nada |

## Los tres niveles

```
La preparación global                 ← comparadores y lo que jsdom no trae
↓
features/<recorrido>/__tests__/setupTests.ts  ← la red simulada y los dobles del framework
↓
Una función with…() en el fichero de prueba   ← la variante de una prueba
```

| Nivel | Alcance | Qué lleva |
|---|---|---|
| Global | Todas las pruebas | Comparadores y lo que jsdom no trae |
| `setupTests.ts` | Las pruebas de un recorrido | La red simulada, los dobles del framework y el estado de partida |
| `with…()` | Una prueba, o un fichero | Una variante de red |

`setupTests.ts` está en [../patterns/setup-tests-file.md](../patterns/setup-tests-file.md).
