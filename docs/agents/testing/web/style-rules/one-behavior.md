# Un comportamiento por prueba

Regla 5: de qué tamaño es una prueba.

## El principio

Cada `it()` comprueba **un solo comportamiento**. Si comprueba varias cosas, todas son parte del mismo comportamiento.

Un comportamiento es **una acción de la persona y sus consecuencias visibles.**

```tsx
// ✅ Un comportamiento: «la pieza se enseña con todos sus datos»
it('shows a piece with its name, its specs and who provides it', async () => {
  render(<GigSheetScreen />)

  const piece = await screen.findByRole('listitem', { name: /cabezal de bajo/i })
  const power = within(piece).getByText('500 W')
  expect(power).toBeInTheDocument()
  const impedance = within(piece).getByText('4 ohmios')
  expect(impedance).toBeInTheDocument()
  const provider = within(piece).getByText('La pone Los Ejemplo')
  expect(provider).toBeInTheDocument()
})
```

Las tres comprobaciones miran partes del mismo resultado.

```tsx
// ❌ Dos comportamientos mezclados
it('shows the posts and filters them when typing', async () => {
  // Comportamiento 1: enseñar
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const bassHead = within(board).getByText('Cabezal de bajo')
  expect(bassHead).toBeInTheDocument()

  // Comportamiento 2: filtrar
  await typeInPieceFilter('batería')
  const filteredOut = within(board).queryByText('Cabezal de bajo')
  expect(filteredOut).not.toBeInTheDocument()
})
```

Son dos acciones con resultados independientes. Van en dos pruebas.

## Cómo se parte

```tsx
// Esto:
it('shows the posts and filters them when typing', async () => { ... })

// Pasa a ser esto:
it('shows the wanted posts of the city when the board opens', async () => { ... })
it('shows only the matching posts when the user types a piece', async () => { ... })
```

## Varias comprobaciones están bien

Siempre que comprueben el mismo comportamiento.

```tsx
// ✅ Una acción que cambia varias cosas a la vista
it('closes the deal when the organizer picks a reply and confirms', async () => {
  render(<WantedScreen />)

  await clickPickReply('Local de ensayo Ejemplo')
  await clickConfirm()

  const dealClosed = await screen.findByRole('status')
  expect(dealClosed).toHaveTextContent(/trato cerrado/i)
  const pickButton = screen.queryByRole('button', { name: /elegir/i })
  expect(pickButton).not.toBeInTheDocument()
})
```

```tsx
// ❌ Esto son dos pruebas
it('shows the piece and the count of uncovered pieces', async () => {
  const bassHead = within(pieces).getByText('Cabezal de bajo') // comportamiento 1
  expect(bassHead).toBeInTheDocument()
  const uncoveredCount = screen.getByText('2 piezas sin cubrir') // comportamiento 2
  expect(uncoveredCount).toBeInTheDocument()
})
```

## El nombre, cuando hay varias partes

Si el comportamiento tiene varias partes, el nombre las dice:

```tsx
it('shows a piece with its name, its specs and who provides it', async () => { ... })
it('filters the board by city and by piece', async () => { ... })
```

## Lo que se gana

| Qué | Cómo |
|---|---|
| Claridad | El nombre dice exactamente qué se comprueba |
| Depuración | Si falla, se sabe qué se ha roto |
| Cobertura | Se ve qué comportamientos están probados |
| Reordenar | Cambiar un comportamiento no toca las pruebas de otro |
| Lectura | Una prueba corta se lee mejor |

## Resumen

| Aspecto | Regla |
|---|---|
| Un comportamiento | Una acción y sus consecuencias visibles |
| Varias comprobaciones | Se permiten si miran el mismo comportamiento |
| Se parte cuando | Hay dos acciones, o dos resultados independientes |
| El nombre | Dice el comportamiento, no cada comprobación |
