# Esperas

Regla 9: cómo se espera a lo que no llega en el acto.

## El principio

Lo que aparece después de una petición o de un cambio de estado **se espera con `findBy` o con `waitFor`.** Nunca con un temporizador.

```tsx
// ✅ Bien
const saved = await screen.findByRole('status')
expect(saved).toHaveTextContent(/guardado/i)

// ❌ Mal: puede fallar porque el elemento aún no está
const saved = screen.getByRole('status')
expect(saved).toHaveTextContent(/guardado/i)
```

## `findBy` o `waitFor`

| Qué necesitas | Qué se usa |
|---|---|
| Un elemento que llega | `findBy` |
| Varias comprobaciones a la vez | `waitFor` |
| Que algo desaparezca | `waitFor` con `queryBy` y `.not` |

**Un elemento que llega:**

```tsx
it('shows the pieces of the gig sheet when it opens', async () => {
  render(<GigSheetScreen />)

  const pieces = await screen.findByRole('list', { name: /piezas del concierto/i })
  const bassHead = within(pieces).getByText('Cabezal de bajo')
  expect(bassHead).toBeInTheDocument()
})
```

**Varias comprobaciones:**

```tsx
await waitFor(() => {
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(1)
  const bassHead = within(board).getByText('Cabezal de bajo')
  expect(bassHead).toBeInTheDocument()
})
```

**Algo que desaparece:**

```tsx
await waitFor(() => {
  const loading = screen.queryByRole('status', { name: /cargando/i })
  expect(loading).not.toBeInTheDocument()
})
```

## La puerta de carga

Saber que la pantalla ya ha pintado es localizar, así que se hace **por rol y nombre accesible, nunca por texto.** Una puerta de carga por texto no falla cuando el rótulo cambia: se cuelga hasta agotar el tiempo. El detalle está en [queries.md](queries.md).

```tsx
// ❌ Se cuelga si cambia el rótulo
await screen.findByText('Piezas del concierto')

// ✅ Falla diciendo qué rol y qué nombre no encuentra
const pieces = await screen.findByRole('list', { name: /piezas del concierto/i })
```

## Lo que no está

Para comprobar que algo no está se usa `queryBy` con `.not`. `getBy` no vale: falla antes de llegar a la comprobación.

```tsx
// ✅
const error = screen.queryByRole('alert')
expect(error).not.toBeInTheDocument()

// ❌
expect(() => screen.getByRole('alert')).toThrow()
```

## El tiempo de espera

`findBy` y `waitFor` esperan 1.000 ms por defecto. Se cambia solo cuando hace falta, y con un comentario que diga por qué.

```tsx
// The API takes up to 2 s to wake up, and the notice stays until it answers
await waitFor(
  () => {
    const wakingUp = screen.queryByRole('status', { name: /despertando/i })
    expect(wakingUp).not.toBeInTheDocument()
  },
  { timeout: 3000 },
)
```

## Las reglas

**Siempre `await`.** Sin él, la prueba sigue sin esperar y puede pasar sin haber comprobado nada.

```tsx
await waitFor(() => { ... }) // ✅
waitFor(() => { ... }) // ❌
```

**Dentro de un `waitFor` siempre hay un `expect`.**

```tsx
// ❌ No comprueba nada
await waitFor(() => {
  screen.getByRole('status')
})

// ✅
await waitFor(() => {
  const saved = screen.getByRole('status')
  expect(saved).toBeInTheDocument()
})
```

**No se anidan.**

```tsx
// ❌
await waitFor(async () => {
  await waitFor(() => { ... })
})

// ✅ Uno detrás de otro
await waitFor(() => { ... })
await waitFor(() => { ... })
```

**Dentro de un `waitFor` no se actúa.** Solo se comprueba. La acción va antes, y una sola vez: `waitFor` repite su función hasta que pasa.

## Lo que no se hace

**Un temporizador en vez de una espera:**

```tsx
// ❌ Lento, y falla a ratos
await new Promise((resolve) => setTimeout(resolve, 500))
const saved = screen.getByRole('status')

// ✅
const saved = await screen.findByRole('status')
```

Si lo que se prueba depende del tiempo, como un plazo o un aviso que espera, se usa el reloj simulado de Vitest. No se espera de verdad.

## Resumen

| Concepto | Regla |
|---|---|
| Un elemento que llega | `findBy` |
| Varias comprobaciones, o algo que desaparece | `waitFor` |
| Lo que no está | `queryBy` con `.not` |
| La puerta de carga | Por rol y nombre, nunca por texto |
| El tiempo de espera | El de por defecto, salvo motivo escrito |
| Nunca | Un temporizador, un `waitFor` sin `await`, sin `expect` o anidado |
