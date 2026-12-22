# Comparadores explícitos

Regla 8: qué comparador se usa para cada cosa.

## El principio

Se usa el comparador que dice lo que se comprueba, no uno genérico. Cuando falla, su mensaje explica qué esperaba.

## Por tipo

**Está o no está, y se ve o no se ve:**

```tsx
expect(element).toBeInTheDocument()
expect(element).toBeVisible()
expect(element).toBeDisabled()
expect(element).toBeEnabled()
```

**Contenido y atributos:**

```tsx
expect(element).toHaveTextContent('Cabezal de bajo')
expect(link).toHaveAttribute('href', '/hojas/abc123')
expect(element).toHaveAccessibleName('Base de batería: cubierta')
expect(field).toHaveAccessibleDescription('Escribe una dirección con calle y número')
```

**Campos de un formulario:**

```tsx
expect(checkbox).toBeChecked()
expect(checkbox).not.toBeChecked()
expect(input).toHaveValue('Bilbao')
expect(field).toBeInvalid()
```

**Listas:**

```tsx
expect(items).toHaveLength(3)
expect(names).toEqual(['Base de batería', 'Cabezal de bajo'])
```

**Texto con patrón:**

```tsx
expect(text).toMatch(/quedan \d+ días/i)
```

## El estado se comprueba por lo que la persona percibe

El estado de un elemento se comprueba con su atributo ARIA estándar, no con una clase ni con un estilo.

```tsx
// ✅ Lo que percibe la persona, también con un lector de pantalla
expect(tab).toHaveAttribute('aria-current', 'page')
expect(toggle).toHaveAttribute('aria-pressed', 'true')
expect(option).toBeChecked()

// ❌ Cómo está hecho
expect(tab).toHaveClass('active')
expect(toggle).toHaveStyle('background: var(--color-tension)')
expect(option).toHaveAttribute('data-state', 'checked')
```

Si un estado solo se puede comprobar por su clase, la persona que usa un lector de pantalla tampoco lo percibe. Es un fallo del componente.

Esto vale para la prueba de una página y para la prueba unitaria. La excepción es la historia de un componente de `packages/ui`, que sí comprueba sus colores contra su token: está en `docs/agents/contract-photo.md`, «Una historia por estado».

## La negación

```tsx
const error = screen.queryByRole('alert')

// ✅ Con .not
expect(error).not.toBeInTheDocument()
expect(checkbox).not.toBeChecked()

// ❌ Negada a mano
expect(error).toEqual(null)
expect(checkbox.checked).toBe(false)
```

## Los espías

Los comparadores de un espía, `toHaveBeenCalledWith` y `toHaveBeenCalledTimes`, se reservan para la frontera que la persona percibe:

- **La navegación,** cuando la prueba comprueba a propósito que la dirección cambia.
- **Lo que se guarda en el dispositivo,** cuando eso es el comportamiento.

No se usan para contar las llamadas a la API ni para mirar sus parámetros. El motivo está en [../philosophy.md](../philosophy.md).

```tsx
// ✅ La dirección la ve la persona
expect(push).toHaveBeenCalledWith('/tablon/bilbao?pieza=cabezal')

// ❌ La petición no la ve
expect(fetchSpy).toHaveBeenCalledWith('/api/boards/bilbao?piece=cabezal')
```

## Los errores de siempre

**`toBe` con un objeto:** compara la referencia, no el contenido. Para objetos y listas, `toEqual`.

```tsx
expect(names).toBe(['Base de batería']) // ❌ falla siempre
expect(names).toEqual(['Base de batería']) // ✅
```

**`.length` en vez de `toHaveLength`:**

```tsx
expect(items.length).toBe(3) // ❌ si falla, solo dice «esperaba 3 y hay 2»
expect(items).toHaveLength(3) // ✅ si falla, enseña la lista
```

**Una instantánea para comprobar un comportamiento:**

```tsx
expect(element).toMatchSnapshot() // ❌ frágil, y no dice qué se espera
expect(element).toHaveTextContent('Trato cerrado') // ✅
```

Las instantáneas no se usan en las pruebas de las páginas.

## Resumen

| Qué se comprueba | Comparador |
|---|---|
| Que está | `toBeInTheDocument`, y con `queryBy` y `.not` para lo que no está |
| Que se ve o se puede usar | `toBeVisible`, `toBeDisabled`, `toBeEnabled` |
| Contenido | `toHaveTextContent`, `toHaveAccessibleName`, `toHaveAttribute` |
| Un campo | `toBeChecked`, `toHaveValue`, `toBeInvalid` |
| Un estado | El atributo ARIA, nunca una clase ni un estilo |
| Una lista | `toHaveLength`, `toEqual` |
| Un objeto | `toEqual`, no `toBe` |
| Un espía | Solo la navegación y lo guardado en el dispositivo |
