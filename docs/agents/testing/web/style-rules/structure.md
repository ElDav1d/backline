# Estructura, nombres y las tres partes

Reglas 1, 2 y 3: cómo se ordena y se nombra una prueba.

## Regla 1: estructura plana, sin `describe()`

Todas las pruebas van en el primer nivel, con `it()`. No se agrupa con `describe()`.

```tsx
// ✅ Bien
it('shows the wanted posts of the city when the board opens', async () => { ... })
it('shows only the matching posts when the user types a piece', async () => { ... })
it('shows an error message when the board cannot be loaded', async () => { ... })
```

```tsx
// ❌ Mal
describe('filtering', () => {
  it('shows only the matching posts when the user types a piece', async () => { ... })
})

describe('error handling', () => {
  it('shows an error message when the board cannot be loaded', async () => { ... })
})
```

Por qué:

- Un `describe()` no añade información: solo anida.
- Con nombres descriptivos no hace falta anidar.
- Si el fichero crece demasiado, se parte en ficheros. No se agrupa dentro de uno. Cuándo se parte está en [../file-organization/split-when.md](../file-organization/split-when.md).

## Regla 2: el nombre dice lo que hace y ve la persona

El nombre describe el comportamiento desde quien lo usa, no cómo está hecho.

Va en inglés, como todo el código (`docs/adr/0008-codigo-en-ingles-glosario-en-espanol.md`). Los textos de la interfaz que aparecen dentro de la prueba van en castellano, porque son lo que se pinta.

El patrón:

```
[lo que se ve] when [lo que pasa o lo que hace la persona]
```

```tsx
// ✅ El comportamiento
it('shows only the matching posts when the user types the full name of a piece', async () => { ... })
it('shows an error message when the board cannot be loaded', async () => { ... })
it('marks the piece as covered when a band says it brings it', async () => { ... })
```

```tsx
// ❌ Lo de dentro
it('should call the API with correct params', () => { ... })
it('should update the query cache', () => { ... })
it('calls filterPosts()', () => { ... })
```

Por qué:

- La persona no ve hooks, llamadas a la API ni funciones internas.
- La prueba documenta qué tiene que pasar, visto desde fuera.
- Cuando falla, el nombre dice qué comportamiento se ha roto, no qué línea.

## Regla 3: preparar, actuar y comprobar

Cada prueba tiene tres partes, separadas a la vista.

```tsx
it('shows only the matching posts when the user types a piece', async () => {
  // Arrange
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const allPosts = within(board).getAllByRole('listitem')
  expect(allPosts).toHaveLength(3)

  // Act
  await typeInPieceFilter('cabezal')

  // Assert
  await waitFor(() => {
    const matchingPosts = within(board).getAllByRole('listitem')
    expect(matchingPosts).toHaveLength(1)
  })
})
```

| Parte | Qué va | Ejemplo |
|---|---|---|
| Preparar | Pintar, esperar a que cargue y dejar el estado de partida | `render()`, `await screen.findByRole()` |
| Actuar | Lo que hace la persona | Un helper de interacción: `typeInPieceFilter()`, `clickPublish()` |
| Comprobar | El resultado que se ve | `expect(...).toBeInTheDocument()`, `expect(...).toHaveLength()` |

Las tres marcas, `// Arrange`, `// Act` y `// Assert`, se escriben cuando la prueba es larga. Son la única excepción a la regla de los comentarios.

### Una preparación y varios pares de actuar y comprobar

Cuando el escenario es una secuencia, se numeran:

```tsx
it('lets a band take a piece and give it back', async () => {
  // Arrange
  render(<GigSheetScreen />)
  const piece = await screen.findByRole('listitem', { name: /base de batería/i })

  // Act 1
  await clickProvidePiece('Base de batería')

  // Assert 1
  const provider = within(piece).getByText('La pone Los Ejemplo')
  expect(provider).toBeInTheDocument()

  // Act 2
  await clickReleasePiece('Base de batería')

  // Assert 2
  const providerAfterRelease = within(piece).queryByText('La pone Los Ejemplo')
  expect(providerAfterRelease).not.toBeInTheDocument()
})
```

Por qué tres partes:

- **Claridad:** quien lee sabe qué pasa en cada paso.
- **Mantenimiento:** si falla, se ve en qué parte.
- **Cambios:** reordenar el código es más seguro cuando la prueba tiene forma.

## Resumen

| Regla | Clave |
|---|---|
| 1. Estructura plana | Sin `describe()`. Si crece, se parte en ficheros |
| 2. Nombres descriptivos | Lo que hace y ve la persona, no cómo está hecho |
| 3. Tres partes | Preparar, actuar y comprobar, separadas a la vista |
