# Los ternarios

Decidido el 21 de diciembre de 2026, en la pregunta 225 del plan. Los TSX con ternarios a chorro se leen mal: los que eligen qué se pinta y los que van dentro de un atributo.

- **Un ternario sencillo se queda,** si se lee con facilidad: elige entre dos cosas cortas, en una línea y fuera de un atributo. No se trata de quitarlos todos.
- **No se anidan, sea cual sea la circunstancia.** Un ternario dentro de otro no se escribe nunca, y el lint no admite excepción con comentario.
- **Un ternario no elige entre algo y nada.** Si una rama es `undefined` o `null`, no es un ternario:
  - para pintar un elemento o no pintarlo, `&&`, con un booleano a la izquierda: un número o un texto pintarían `0` o una cadena vacía;
  - para un valor, una función flecha con buen nombre, con `if` y `return` temprano.
- **Dentro de un atributo no se decide,** ni con un ternario sencillo. El valor llega ya decidido, con nombre.
- **Un ternario no se mezcla con `??`, `||` ni `&&` en la misma expresión.** Ni el ternario dentro de ellos ni ellos dentro del ternario. Se parte en pasos con nombre, o lo decide una función.
- **Lo que no cabe en un ternario sencillo lo decide una función flecha con buen nombre,** con `if` y `return` temprano, o un componente pequeño con nombre.
- **Una función por decisión,** no una función con parámetros para varias. Si dos campos deciden su error igual, salen dos funciones casi iguales. El nombre dice qué decide, no cómo: `pieceError`, no `getErrorOrUndefined`.
- **«A chorro» no lo mide el lint.** Si una vista junta muchos ternarios sencillos y cuesta de leer, se sacan a funciones con nombre igualmente.

```tsx
// Se queda: sencillo y se lee
<p>{isOpen ? t.open : t.closed}</p>

// Antes: elige entre algo y nada, dentro de un atributo
<TextField
  label={t.piece}
  error={problems?.piece ? t.pieceMissing : undefined}
/>
{replies.length > 0 ? <ReplyList replies={replies} /> : null}

// Después
const pieceError = () => {
  if (!problems?.piece) return undefined
  return t.pieceMissing
}
const hasReplies = replies.length > 0

<TextField label={t.piece} error={pieceError()} />
{hasReplies && <ReplyList replies={replies} />}
```

- **Lo comprueba ESLint, en la web y en el paquete,** con las reglas `backline/no-nested-ternary`, que rechaza el ternario anidado y que ningún comentario puede saltarse (lo impide `no-restricted-disable`), `backline/readable-ternaries`, que rechaza los otros tres casos de arriba, también cuando el `??`, `||` o `&&` va más adentro de la misma expresión, y `backline/jsx-and-needs-boolean`, que rechaza un `&&` que pinta, entre las llaves del JSX o con un elemento a su derecha, como en un `map` o un `return`, cuyo lado izquierdo no es un booleano. La segunda necesita los tipos: se compara (`items.length > 0`) o se le da nombre. Cada mensaje dice dónde está la regla. Los ternarios de una prueba o de una historia valen igual.

# Los `?.` y los `??`

Un `x ?? ''` suelto se lee de un vistazo. Junto a un `?.` hay que pararse a pensar cuál de los dos falta.

- **Un `??` no va junto a un `?.` en la misma expresión,** ni dos `??` encadenados (`a ?? b ?? c`). Lo decide una función con buen nombre, con `if` y `return` temprano, o pasos con nombre.
- **Un `??=` cuenta como un `??`:** `x ??= a?.b` y `x ??= a ?? b` no se escriben, y `x ??= ''` sí.
- **Las otras propiedades de un objeto, los otros elementos de un array y los otros argumentos de una llamada** son expresiones aparte: `{ day: form?.day, name: name ?? '' }` pasa.

```ts
// Antes
return form?.deadline ?? ''
return gig.city ?? gig.venue ?? texts.gigSheet.open.title

// Después
if (form === null) return ''
return form.deadline

if (gig.city !== null) return gig.city
return gig.venue ?? texts.gigSheet.open.title
```

- **Esto lo comprueba ESLint, en la web y en el paquete,** con `backline/readable-nullish`, que ningún comentario puede saltarse. Vale también en las pruebas y en las historias.
- **Esto no lo comprueba ESLint, y lo mira quien revisa:** que no se escriba lo mismo con otra forma. Ni `||` en lugar de `??`, ni `x && x.y`, ni la misma expresión partida en constantes cuyo nombre no dice nada. Un ternario de «algo o nada» tampoco vale, y ese sí lo rechaza el lint, con las reglas de «Los ternarios».
