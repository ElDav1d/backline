# Prueba tipo: navegar

Va en la prueba principal o en `{Pantalla}.Navigation.test.tsx`.

## La regla: la comprobación sigue a la semántica del elemento

No son dos formas a elegir por comodidad. La forma de comprobar depende de **qué elemento HTML le corresponde al gesto:**

| El gesto | El elemento | Cómo se comprueba |
|---|---|---|
| Ir a una dirección, fija o conocida | Un enlace | Por rol `link` y su `href`. Nunca con el espía del enrutador |
| Una acción que navega después de una lógica o de una validación: un destino calculado, el envío de un formulario | Un botón | Con el espía del enrutador |

Por qué es una regla y no una preferencia: comprobar que el enrutador se llamó **también pasa** con un botón que hace de enlace. El espía da por bueno un elemento mal elegido y lo cuela en la PR. Comprobar por rol `link` y `href` obliga a que sea un enlace de verdad: si el producto usa un botón, `getByRole('link')` no lo encuentra y la prueba se queda en rojo.

La regla de código hermana está en `docs/agents/web.md`: navegar es un enlace, nunca un botón.

## Un enlace: se comprueba su `href`

Es el caso normal de navegar.

```tsx
it('links each post to its public page', async () => {
  render(<BoardScreen />)

  const postLink = await screen.findByRole('link', { name: /cabezal de bajo/i })
  expect(postLink).toHaveAttribute('href', '/se-busca/w1')
})
```

No se pulsa el enlace ni se mira adónde va: el `href` es lo que la persona tiene delante.

## Una acción que navega: se comprueba el enrutador

```tsx
it('goes to the new deal when the organizer picks a reply and confirms', async () => {
  render(<WantedScreen />)

  await clickPickReply('Local de ensayo Ejemplo')
  await clickConfirm()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/tratos/d1')
  })
})
```

`navigation.push` es el espía del doble del enrutador, y sale de `./setupTests`. Está en [next-mocks.md](next-mocks.md).

## Lo que se cuida

- **La dirección esperada se escribe a mano,** entera. No se monta con una función del código.
- **Un enlace no se comprueba con el espía.** Si para comprobar una navegación simple necesitas el espía, lo que falla es el elemento.

## Resumen

| Caso | Qué se sustituye | Qué se comprueba |
|---|---|---|
| Un enlace | Nada | `expect(link).toHaveAttribute('href', '…')` |
| Una acción que navega | El enrutador del framework | `expect(navigation.push).toHaveBeenCalledWith('…')` |
