# Cuándo se parte un fichero de pruebas

Un fichero de pruebas no crece sin fin. Cuando crece, se parte por aspectos, no se agrupa con `describe()`.

## Las señales

### 1. El tamaño

| Pruebas en el fichero | Qué se hace |
|---|---|
| De 1 a 7 | Se quedan en la prueba principal: `Board.test.tsx` |
| De 8 a 12 | Se parte si hay aspectos claros |
| 13 o más, o más de unas 250 líneas | Se parte |

### 2. Comportamientos independientes

Pruebas que miran aspectos que no tienen que ver entre sí:

```tsx
// Juntas mientras son pocas
it('shows the wanted posts of the city when the board opens', async () => { ... }) // primer pintado
it('shows only the matching posts when the user types a piece', async () => { ... }) // filtro
it('shows an error message when the board cannot be loaded', async () => { ... }) // error

// Separadas cuando crecen
// Board.test.tsx                → el primer pintado
// Board.FilterByPiece.test.tsx  → todo lo del filtro
// Board.ErrorHandling.test.tsx  → todo lo de los errores
```

### 3. Una preparación distinta

Si un aspecto necesita que la red responda de otra manera en todas sus pruebas, es un fichero aparte, con su propio `beforeEach()`:

```tsx
// Board.ErrorHandling.test.tsx
beforeEach(() => {
  withServerError()
})

it('shows an error message when the board cannot be loaded', async () => { ... })
it('offers to try again when the board cannot be loaded', async () => { ... })
```

`withServerError()` es una variante de red con nombre. Está en [../patterns/api-mocks.md](../patterns/api-mocks.md).

## Qué es un buen aspecto

Un aspecto es algo que la persona **usa o percibe como un bloque.**

```
✅ Buen aspecto
- FilterByPiece    (la persona filtra de varias formas)
- AssignPieces     (la persona reparte piezas varias veces)
- Reconfirm        (la persona reconfirma un trato)
- LoadingState     (lo que se ve mientras espera)
- ErrorHandling    (lo que se ve cuando algo falla)

❌ Mal aspecto
- ClicksFirstPost      (demasiado concreto)
- ShowsPieceName       (una sola comprobación)
- ChecksIfPostExists   (cómo está hecho, no qué hace la persona)
```

## Cómo evoluciona un fichero

**Primero, un fichero con seis pruebas:**

```tsx
// Board.test.tsx
it('shows the wanted posts of the city when the board opens', ...)
it('shows each post with its piece, its date and its deadline', ...)
it('shows only the matching posts when the user types a piece', ...)
it('shows an error message when the board cannot be loaded', ...)
it('shows a waiting notice while the board loads', ...)
it('links each post to its public page', ...)
```

**Después crece a catorce, y se parte en tres:**

```tsx
// Board.test.tsx (5)
it('shows the wanted posts of the city when the board opens', ...)
it('shows each post with its piece, its date and its deadline', ...)
it('links each post to its public page', ...)
it('shows the city filter with the current city', ...)
it('shows a notice when the city has no posts', ...)

// Board.FilterByPiece.test.tsx (5)
it('shows only the matching posts when the user types a piece', ...)
it('ignores upper and lower case when filtering', ...)
it('shows all the posts again when the user clears the filter', ...)
it('shows a notice when no post matches', ...)
it('keeps the city when the user filters by piece', ...)

// Board.ErrorHandling.test.tsx (4)
it('shows an error message when the board cannot be loaded', ...)
it('offers to try again when the board cannot be loaded', ...)
it('loads the board when the user tries again', ...)
it('keeps the filters when the user tries again', ...)
```

## Lo que no se hace

**Partir por cómo está hecho por dentro:**

```
❌ Board.useBoardQuery.test.tsx
❌ Board.filterPosts.test.tsx
```

La prueba de una página describe lo que hace la persona, no la estructura interna. El modelo no tiene pruebas propias: [../model-unit-tests.md](../model-unit-tests.md).

**Partir por cada resultado:**

```
❌ Board.ShowsFirstPost.test.tsx
❌ Board.ShowsDeadline.test.tsx
```

Demasiados ficheros, difíciles de mantener.

**Un fichero para una sola prueba.** Un aspecto tiene al menos tres o cuatro pruebas relacionadas. Con menos, se queda en la prueba principal.

## La lista: ¿lo parto?

- [ ] ¿Hay más de 12 pruebas en el fichero?
- [ ] ¿Puedo agrupar varias por un comportamiento común?
- [ ] ¿Hay pruebas que necesitan una preparación distinta?
- [ ] ¿El nombre del fichero nuevo describe algo que hace o percibe la persona?

Con dos respuestas afirmativas o más, se parte.

## Resumen

| Señal | Qué se hace |
|---|---|
| De 1 a 7 pruebas | Un fichero, la prueba principal |
| De 8 a 12 | Se parte si hay aspectos claros |
| 13 o más, o más de unas 250 líneas | Se parte |
| Una preparación distinta | Un fichero aparte, con su `beforeEach()` |
| Un aspecto | Algo que la persona usa o percibe como un bloque, con tres o cuatro pruebas como mínimo |
