# Comentarios

Regla 7: cuándo se comenta una prueba y cuándo no.

## El principio

**Un comentario dice el porqué, nunca el qué.** El qué tiene que verse en el código. Si hace falta un comentario para explicarlo, lo que hay que mejorar es el código o el nombre de la prueba.

## Comentarios que sí

**Por qué ese valor y no otro:**

```tsx
// "cabezal" matches "Cabezal de bajo" but not "Base de batería"
await typeInPieceFilter('cabezal')
const posts = within(board).getAllByRole('listitem')
expect(posts).toHaveLength(1)
```

**Una decisión que no es evidente:**

```tsx
// The deadline is checked against a fixed clock: the label depends on today
vi.setSystemTime(new Date('2026-12-10T10:00:00Z'))
```

**Un límite de la prueba:**

```tsx
// jsdom does not lay out the page, so this test cannot tell whether the bottom bar covers the field
```

**Un apaño:**

```tsx
// Work around jsdom not implementing matchMedia: the theme reads it on mount
```

## Comentarios que no

**Los que dicen el qué:**

```tsx
// ❌ Lo dice el helper
// Type "cabezal" in the piece filter
await typeInPieceFilter('cabezal')

// ✅ Sin comentario
await typeInPieceFilter('cabezal')
```

**Los que describen una función estándar:**

```tsx
// ❌
// Expect 2 items
expect(items).toHaveLength(2)
```

**Los que repiten el nombre de la prueba:**

```tsx
// ❌
it('shows the wanted posts of the city when the board opens', async () => {
  // Render the board
  render(<BoardScreen />)
})
```

## Un buen nombre ahorra comentarios

```tsx
// ❌ Necesita el comentario para entenderse
it('filter test', async () => {
  // Type a term that matches one post only
  await typeInPieceFilter('cabezal')
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(1)
})

// ✅ No lo necesita
it('shows one post when the user types a piece that only one post has', async () => {
  await typeInPieceFilter('cabezal')
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(1)
})
```

## La pregunta que lo decide

**«Si borro este comentario, ¿la prueba se sigue entendiendo?»**

- **Sí:** sobra.
- **No:** explica algo que no está en el código. Se queda.

## Las marcas de las tres partes

`// Arrange`, `// Act` y `// Assert` son la única excepción. Se escriben cuando la prueba es larga, como dice [structure.md](structure.md).

## Resumen

| Tipo | Regla | Ejemplo |
|---|---|---|
| El porqué | Se comenta | «"cabezal" matches one post only» |
| El qué | No se comenta | Lo dice el helper |
| El cómo | No se comenta | Lo enseña el código |
| Una decisión no evidente | Se comenta | «Fixed clock: the label depends on today» |
| Un límite o un apaño | Se comenta | «jsdom does not lay out the page» |
