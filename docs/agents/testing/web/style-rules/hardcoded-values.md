# Valores escritos a mano, nunca constantes

Regla 6: en una prueba, el valor esperado se escribe; no se importa.

## El principio

**Una prueba no importa constantes del dominio.** El valor esperado va escrito y a la vista.

```tsx
// ✅ Escrito a mano
it('shows at most 20 posts per page', async () => {
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const posts = within(board).getAllByRole('listitem')
  expect(posts).toHaveLength(20)
})
```

```tsx
// ❌ Atado a una constante
import { POSTS_PER_PAGE } from '../model/board'

const posts = within(board).getAllByRole('listitem')
expect(posts).toHaveLength(POSTS_PER_PAGE)
```

## Por qué

**La prueba deja de depender del código que comprueba.** Si la prueba importa la constante, pasa siempre: compara el código consigo mismo. Si alguien cambia el 20 por un 2 sin querer, la prueba sigue en verde. Con el valor escrito, la prueba se pone roja, y decides tú si lo que tiene que cambiar es el código o la prueba.

**La prueba documenta el valor esperado.** Quien la lee sabe qué se espera sin ir a buscar una constante.

## Los casos de siempre

| Qué | ✅ Se escribe | ❌ No se importa |
|---|---|---|
| Un límite o un número | `toHaveLength(20)` | `toHaveLength(POSTS_PER_PAGE)` |
| Un plazo | `'Quedan 3 días'` | Una cadena montada con `DEADLINE_WARNING_DAYS` |
| Un texto de la interfaz | `/publicar/i` | El texto leído del fichero de textos |
| La dirección de una petición simulada | `'/api/boards/bilbao'` | Una dirección montada con una constante o con una función del código |
| Un valor guardado en el dispositivo | `'dark'` | `THEME_DEFAULT` |

El texto de la interfaz entra en la regla. Una prueba que lee el fichero de textos para saber qué esperar no detecta que el texto esté mal ni que falte.

## La excepción: los datos de la prueba

Sí se importan los datos que la propia prueba le da a la pantalla:

```tsx
import { boardMock } from './mocks'

it('shows the wanted posts of the city when the board opens', async () => {
  render(<BoardScreen />)
  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })
  const bassHead = within(board).getByText('Cabezal de bajo') // ← el valor esperado, escrito
  expect(bassHead).toBeInTheDocument()
})
```

`boardMock` es un dato de entrada de la prueba, no una constante del dominio. Y aun así, **lo esperado se escribe:** la comprobación dice `'Cabezal de bajo'`, no `boardMock.posts[0].piece`.

Los tipos generados del contrato de la API tampoco son constantes del dominio. Se usan para tipar los datos de la prueba.

## La pregunta que lo decide

**«Si cambio esto que importo, ¿puede cambiar lo que la prueba comprueba sin que yo toque la prueba?»**

- **No:** se puede importar. Es un dato de la prueba.
- **Sí:** se escribe a mano. Es una constante del dominio.

## Resumen

| Concepto | Regla |
|---|---|
| Constantes del dominio | Escritas en la prueba, no importadas |
| Textos de la interfaz | Escritos en la prueba, no leídos del fichero de textos |
| Datos de la prueba | Sí se importan, de su fichero de datos |
| Valores esperados | Explícitos y a la vista, también cuando salen de un dato importado |
