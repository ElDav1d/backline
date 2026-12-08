# Consultas semánticas

Regla 4: cómo se elige un elemento en una prueba.

## El orden de preferencia

1. `getByRole()` y `findByRole()`: el rol y el nombre accesible.
2. `getByLabelText()` y `findByLabelText()`: los campos de un formulario.
3. `getByText()` y `findByText()`: solo para comprobar contenido.

`getByTestId()` y `querySelector()` no se usan nunca. El lint los rechaza.

Por qué este orden:

- **Por rol:** si la consulta falla, la interfaz no es accesible. Eso es un fallo del componente, no de la prueba.
- **Por etiqueta:** garantiza que cada campo tiene la suya.
- **Por texto:** comprueba algo que la persona ve.
- **Por identificador de prueba:** depende de un atributo que a la persona no le sirve de nada.

## El texto comprueba contenido, nunca localiza

El orden de arriba es una preferencia. Esta regla dice cuándo el texto está prohibido, y es la que resuelve los casos reales.

- **Localizar un elemento se hace por rol y nombre accesible, siempre.** Cuenta como localizar: acotar con `within()`, subir con `closest()`, interactuar con el elemento, y usarlo de **puerta de carga**, es decir, para saber que la pantalla ya ha pintado.
- **Comprobar un contenido visible se hace con `getByText`,** si ese contenido no tiene rol propio. Convertirlo a rol no lo hace más robusto: lo retuerce.

La puerta de carga por texto es la peor de las tres, porque **no falla: se cuelga.** Cuando el rótulo cambia, `findByText` agota su tiempo en vez de señalar el problema.

```tsx
// ❌ Localizar por texto: cualquier envoltorio nuevo mueve el ámbito sin avisar
const pieces = (await screen.findByText('Piezas del concierto')).closest('div') as HTMLElement

// ✅ Localizar por rol y nombre: solo se mueve si alguien mueve el rol, y eso se ve en el diff
const pieces = await screen.findByRole('list', { name: /piezas del concierto/i })

// ✅ Comprobar un contenido dentro de lo ya acotado
const impedance = within(pieces).getByText('4 ohmios')
expect(impedance).toBeInTheDocument()
```

**Si el elemento que necesitas localizar no tiene nombre accesible, has encontrado un fallo de accesibilidad, no una excusa para buscarlo por texto.** Se le da ARIA de verdad: un `aria-label` que describa lo que hace, con el texto saliendo del fichero de textos. Y se consulta por ahí.

El ciclo de rojo a verde no lo atrapa solo: una consulta por texto va a rojo y después a verde igual de bien. El paso lo das a propósito, o no ocurre.

**Si un elemento publica las dos cosas,** texto y nombre accesible, se prefiere el nombre cuando además comprueba algo que el texto no ve. `getByRole('img', { name: 'Base de batería: cubierta' })` comprueba que el estado es de esa pieza. `getByText('cubierta')` no.

## Ejemplos por tipo

```tsx
// ✅ Semántico
const publish = screen.getByRole('button', { name: /publicar/i })
const back = screen.getByRole('link', { name: /volver a la hoja/i })
const city = screen.getByLabelText(/ciudad/i)
const title = screen.getByRole('heading', { level: 1, name: /hoja del concierto/i })
const pieces = screen.getAllByRole('listitem')
const error = screen.getByRole('alert')
const saved = screen.getByRole('status')
```

```tsx
// ❌ No semántico
const publish = screen.getByTestId('publish-button')
const city = container.querySelector('input[name="city"]')
const first = screen.getAllByRole('button')[0] // por posición: muy frágil
```

## Cada elemento, en una constante con nombre

Todo elemento que se saca de lo pintado se guarda en una constante con nombre antes de usarlo. Vale en todos los contextos: los helpers, las pruebas y las comprobaciones.

Una consulta no se pasa nunca como argumento directo: ni a una acción, ni a `expect`, ni a `within()`.

```tsx
// ❌ La consulta, dentro de la comprobación
expect(screen.getByRole('radio', { name: /nos vale/i })).toBeChecked()

// ✅ Una constante que dice qué es el elemento
const acceptsShared = screen.getByRole('radio', { name: /nos vale/i })
expect(acceptsShared).toBeChecked()
```

El nombre dice **qué es el elemento,** no cómo se busca: `publishButton`, `cityFilter`, `deadlineField`, `pieces`, `board`.

Vale también dentro de un `waitFor`:

```tsx
await waitFor(() => {
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(1)
})
```

## Las tres familias de consultas

| Familia | Qué hace si no encuentra | Cuándo se usa |
|---|---|---|
| `getBy`, `getAllBy` | Falla en el acto | Lo que tiene que estar en el primer pintado |
| `findBy`, `findAllBy` | Espera, por defecto 1.000 ms, y después falla | Lo que aparece después de una petición o de un cambio de estado |
| `queryBy`, `queryAllBy` | Devuelve `null` | Comprobar que algo **no** está |

```tsx
const error = await screen.findByRole('alert') // llega después de una petición

const noError = screen.queryByRole('alert') // no tiene que estar
expect(noError).not.toBeInTheDocument()
```

## Acotar con `within()`

**La consulta se acota al contenedor más concreto posible.** Una consulta global, `screen.getBy…`, solo vale cuando el elemento es único en toda la pantalla y no puede aparecer en otra sección.

El motivo es de prevención. El mismo texto puede repetirse en una pantalla con varias secciones. Una consulta global que pasa hoy puede romperse mañana, cuando otra sección enseñe el mismo texto.

```tsx
// ❌ Frágil: si otra sección también dice «Sin cubrir», la prueba se rompe
screen.queryByText(/sin cubrir/i)

// ✅ Acotada a su sección
const pieces = screen.getByRole('list', { name: /piezas del concierto/i })
within(pieces).queryByText(/sin cubrir/i)
```

Es obligatorio acotar cuando:

- El elemento vive dentro de una sección, una lista o una región con nombre.
- El texto o el rol puede aparecer en más de un sitio de la pantalla.
- La comprobación es **negativa** y busca **por texto**. Una negativa global por texto puede pasar por el motivo equivocado.

Basta una consulta global cuando:

- El elemento es único por estructura: la única navegación, el `main`, un aviso global.
- No hay otro elemento con ese rol o ese texto en lo pintado.

### La excepción, que va al revés: una negativa por rol y nombre único va sin acotar

Acotar protege de una colisión, pero trae el fallo contrario. Si el contenedor se estrecha, la negativa **pasa en vacío**: no encuentra nada, y por eso no falla. Da igual lo concreto que sea el nombre: que sea único solo cuenta si la consulta no está acotada.

```tsx
// ✅ Un nombre accesible único en la pantalla no tiene ámbito que estrechar
const coveredMark = screen.queryByRole('img', { name: 'Base de batería: cubierta' })
expect(coveredMark).not.toBeInTheDocument()
```

**Toda comprobación negativa se verifica por el otro lado.** Haz aparecer el elemento que niega y mira que la prueba se pone roja. Una negativa que nunca se ha visto fallar no está verificada: está escrita.

## El nombre, con una expresión regular

Se usa una expresión regular con el texto completo que se pinta y solo la marca `/i`.

```tsx
// ✅ No distingue mayúsculas
screen.getByRole('button', { name: /publicar/i })

// ❌ Distingue mayúsculas
screen.getByRole('button', { name: 'PUBLICAR' })
```

No se usan los anclajes `^` y `$`. Si la consulta devuelve varios elementos, la solución es `within()`, no un anclaje.

```tsx
// ❌ Anclajes
screen.getByRole('button', { name: /^publicar$/i })

// ✅ El texto completo con /i
screen.getByRole('button', { name: /publicar/i })
```

## En qué idioma se consulta

**Se consulta por el texto en castellano que ve la persona, no por la clave del fichero de textos.** Las pruebas de pantalla cargan los textos en castellano, que es el único idioma.

```tsx
// ❌ Por la clave
screen.getByRole('button', { name: /wanted\.publish/i })

// ✅ Por el texto que se pinta
screen.getByRole('button', { name: /publicar/i })
```

Por qué:

- **Hace de red de seguridad de los textos.** Si se usa una clave nueva y se olvida su texto, lo que se pinta no coincide con la consulta y la prueba se rompe.
- **Es de fuera adentro:** se comprueba lo que la persona ve.

El coste, aceptado: cambiar un texto rompe la prueba aunque el comportamiento no cambie.

## Los roles más usados

| Rol | HTML | Ejemplo |
|---|---|---|
| `button` | `<button>` | `getByRole('button', { name: /publicar/i })` |
| `link` | `<a href>` | `getByRole('link', { name: /volver/i })` |
| `heading` | `<h1>`, `<h2>`… | `getByRole('heading', { level: 1 })` |
| `textbox` | `<input type="text">`, `<textarea>` | `getByRole('textbox', { name: /dirección/i })` |
| `searchbox` | `<input type="search">` | `getByRole('searchbox', { name: /ciudad/i })` |
| `checkbox` | `<input type="checkbox">` | `getByRole('checkbox', { name: /bajo/i })` |
| `radio` | `<input type="radio">` | `getByRole('radio', { name: /nos vale/i })` |
| `combobox` | `<select>` | `getByRole('combobox', { name: /banda/i })` |
| `list` | `<ul>`, `<ol>` | `getByRole('list', { name: /piezas/i })` |
| `listitem` | `<li>` | `getAllByRole('listitem')` |
| `alert` | `role="alert"` | `getByRole('alert')` |
| `status` | `role="status"` | `getByRole('status')` |
| `navigation` | `<nav>` | `getByRole('navigation')` |
| `main` | `<main>` | `getByRole('main')` |

Una lista o una región solo se localiza por nombre si lo tiene. Si necesitas distinguir dos listas y no tienen nombre accesible, es el fallo de accesibilidad de arriba.

## Cuando no sabes qué rol tiene

```tsx
render(<GigSheetScreen />)
screen.debug() // imprime lo pintado
```

Busca el elemento en la salida y mira su rol. `screen.debug()` no se deja en la prueba.

## Resumen

| Concepto | Clave |
|---|---|
| Preferencia | Rol, después etiqueta, después texto. Nunca identificador de prueba. El texto **comprueba contenido**, nunca localiza |
| Familias | `getBy` para lo que ya está, `findBy` para lo que llega, `queryBy` para lo que no está |
| Constantes | Cada elemento, en una constante con nombre. Una consulta no se pasa como argumento |
| Acotar | `within()` es obligatorio si el elemento vive en una sección o su texto puede repetirse. Una negativa por rol y nombre único va **sin** acotar |
| Nombre | Expresión regular con el texto completo y `/i`, sin anclajes |
| Idioma | El texto en castellano que se pinta, no la clave |
