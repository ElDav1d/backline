# Comandos y flujo de trabajo

## Los comandos

Se lanzan dentro de `apps/web/`, o de `packages/ui/` para el paquete de componentes UI.

| Qué | Comando |
|---|---|
| Todas las pruebas, una vez | `pnpm vitest run` |
| Todas, en modo de vigilancia | `pnpm test` |
| Un solo fichero | `pnpm vitest run '<ruta del fichero>'`, con la ruta entre comillas simples: las de `app/` llevan paréntesis y corchetes, como `'app/(session)/hojas/[link]/__tests__/GigSheet.Detail.test.tsx'`, y sin comillas la terminal da un error antes de llegar a Vitest |
| Las que coinciden con un nombre | `pnpm vitest run -t "<parte del nombre>"` |
| Formato, lint, tipos y pruebas, como la CI | `pnpm check` |

## El flujo, en diez pasos

```
1. La configuración de Vitest y la preparación global
   ↓ (una sola vez, para toda la web)

2. Los dobles de los módulos de Next
   ↓ (la navegación)

3. __tests__/mocks.ts
   ↓ (los datos, tal como los da la API)

4. __tests__/handlers.ts y __tests__/setupTests.ts
   ↓ (lo que responde la red, y su ciclo)

5. __tests__/helpers.ts
   ↓ (lo que hace la persona)

6. La prueba principal
   ↓ (ROJO: falla, la página no existe)

7. La página
   ↓ (VERDE: lo mínimo para que pase)

8. Las pruebas de los aspectos
   ↓ (filtro, error, espera)

9. Reordenar
   ↓ (sacar la lógica al modelo, al papel de datos y a las vistas,
      y los componentes UI, al paquete)

10. Todas las pruebas siguen pasando
```

## Paso a paso: la primera prueba de una página

### Paso 1: lo global, una sola vez

Está en [setup/vitest-config.md](setup/vitest-config.md) y en [setup/global-setup.md](setup/global-setup.md). Si la web ya tiene alguna prueba de una página, está hecho.

### Paso 2: crear el `__tests__/` de la página

Al lado de su `page.tsx`, como dice [file-organization/index.md](file-organization/index.md):

```
app/<ruta>/__tests__/
├── setupTests.ts
├── handlers.ts
├── mocks.ts
└── helpers.ts
```

### Paso 3: rellenar `setupTests.ts`

Está en [patterns/setup-tests-file.md](patterns/setup-tests-file.md).

### Paso 4: rellenar `mocks.ts` y `handlers.ts`

Está en [patterns/api-mocks.md](patterns/api-mocks.md).

### Paso 5: escribir la prueba principal, en rojo

```tsx
// app/(session)/hojas/[link]/__tests__/GigSheet.Detail.test.tsx
import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('shows the title of the gig sheet when it opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', { level: 1, name: /hoja del concierto/i })
  expect(title).toBeInTheDocument()
})
```

La prueba falla: la página no existe todavía.

### Paso 6: escribir la página, en verde

Lo mínimo para que la prueba pase. Nada más.

### Pasos 7 a 10: los aspectos y reordenar

Se añaden las pruebas de los aspectos, cada una en rojo antes que su código:

- El filtro: `Board.FilterByPiece.test.tsx`.
- Los errores: `Board.ErrorHandling.test.tsx`.
- La espera: `Board.LoadingState.test.tsx`.

Después se reordena:

- Lo que convierte el dato en lo que se enseña sale al modelo.
- Las llamadas a la API salen al papel de datos.
- Lo que se pinta sale a las vistas.
- Lo que es un componente UI sale al `ui/` de su recorrido, y al paquete cuando lo usa una segunda pantalla. El ciclo está en [ui-component-unit-tests.md](ui-component-unit-tests.md).

Las pruebas de la página siguen pasando sin tocarlas. Si al reordenar sale al modelo uno de los tres casos de [model-unit-tests.md](model-unit-tests.md), recibe su prueba unitaria en este paso.

## Depuración

**Ver lo que está pintado:**

```tsx
screen.debug()
```

**Ver qué rol tiene un elemento:**

```tsx
screen.debug(element) // solo ese elemento

screen.getByRole('') // falla, y el error lista los roles que hay
```

Ni `screen.debug()` ni esa consulta se dejan en la prueba.

**Pruebas lentas.** `pnpm vitest run --reporter=verbose` enseña lo que tarda cada una.
