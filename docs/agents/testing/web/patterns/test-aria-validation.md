# Prueba tipo: roles, errores de formulario y mensajes de estado

Localizar por rol ya prueba buena parte de la accesibilidad: lo que no tiene rol y nombre no se encuentra. Esta página es para lo que hay que comprobar a propósito.

## `alert` o `status`

| Rol | Para qué | Ejemplos |
|---|---|---|
| `alert` | Algo importante que no puede esperar | Un error al cargar, un error al guardar |
| `status` | Información que no corre prisa | «Guardado», «Sin cobertura», la espera, la hora de la última actualización |

Los dos los anuncia un lector de pantalla. Por eso un mensaje de estado se localiza por su rol, nunca por su texto.

```tsx
it('says the gig sheet is saved when the user saves it', async () => {
  render(<Page />)

  await clickSave()

  const saved = await screen.findByRole('status')
  expect(saved).toHaveTextContent(/guardado/i)
})

it('shows an error when the gig sheet cannot be saved', async () => {
  withSaveError()
  render(<Page />)

  await clickSave()

  const error = await screen.findByRole('alert')
  expect(error).toHaveTextContent(/no hemos podido guardar la hoja/i)
})
```

Si la página enseña varios mensajes de estado a la vez, cada uno tiene nombre accesible y se localiza por él.

## El error de un campo

Un error de formulario se dice con texto, junto al campo, y con cómo arreglarlo. Se comprueba sobre el propio campo:

```tsx
it('says how to fix the deadline when it is after the gig', async () => {
  render(<Page />)

  await typeDeadline('2026-12-25')
  await clickPublish()

  const deadlineField = screen.getByLabelText(/fecha límite/i)
  expect(deadlineField).toBeInvalid()
  expect(deadlineField).toHaveAccessibleDescription(/la fecha límite tiene que ser anterior al concierto/i)
})
```

- **`toBeInvalid()`** comprueba que el campo está marcado como erróneo para quien no lo ve.
- **`toHaveAccessibleDescription()`** comprueba que el texto del error está enlazado al campo, no solo pintado cerca.

No se comprueba el color del borde ni una clase. La excepción es la historia de un componente de `packages/ui`, que sí comprueba sus colores contra su token: está en `docs/agents/contract-photo.md`, «Una historia por estado».

## Cada campo, con su etiqueta

No hace falta una prueba aparte. Los helpers localizan cada campo por su etiqueta, con `getByLabelText` o con `getByRole` y nombre. Un campo sin etiqueta hace fallar la primera prueba que lo usa.

## Los encabezados

```tsx
it('shows one main heading and a heading for each section', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', { level: 1 })
  expect(title).toHaveTextContent(/hoja del concierto/i)
  const sectionHeadings = screen.getAllByRole('heading', { level: 2 })
  expect(sectionHeadings).toHaveLength(3)
})
```

## Los estados de un control

Se comprueban por lo que percibe la persona, como dice [../style-rules/assertion-syntax.md](../style-rules/assertion-syntax.md):

```tsx
const acceptsShared = screen.getByRole('radio', { name: /nos vale/i })
expect(acceptsShared).toBeChecked()

const publishButton = screen.getByRole('button', { name: /publicar/i })
expect(publishButton).toBeDisabled()
```

## Lo que esto no cubre

El contraste, el tamaño de la zona de toque, el foco visible, el texto al 200 % y los 320 px de ancho no se ven en la prueba de una página: jsdom no pinta. Van en las historias y en la revisión manual, como dice `docs/agents/contract-photo.md`.

## Resumen

| Qué | Cómo se comprueba |
|---|---|
| Un mensaje de estado | `findByRole('status')`, y su texto |
| Un error | `findByRole('alert')`, y su texto |
| El error de un campo | `toBeInvalid()` y `toHaveAccessibleDescription()` |
| Una etiqueta | La usan los helpers para localizar el campo |
| Los encabezados | `getByRole('heading', { level })` |
| El estado de un control | `toBeChecked()`, `toBeDisabled()`, o su atributo ARIA |
