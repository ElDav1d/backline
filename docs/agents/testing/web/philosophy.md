# Filosofía

Probar de fuera adentro es comprobar lo que una persona ve y hace, no cómo está hecho por dentro. La prueba de la página es la fuente principal de confianza en que la web funciona: la persona entra en una dirección, encuentra unas cosas, hace otras y espera un resultado. Por eso la prueba vive junto a la página de esa dirección y pinta esa página, como dice [file-organization/index.md](file-organization/index.md).

```
Lo que hace la persona → Lo que cambia en la página → La comprobación
```

## La regla de oro: la perspectiva de quien lo usa

Si una prueba falla solo porque se ha reordenado el interior de un componente, sin que cambie lo que se ve, la prueba está mal escrita.

No importa:

- Qué hook guardó el estado, ni cuántas veces se pintó el componente.
- Qué función interna se llamó.
- Qué hay en la caché de datos.
- Cuántas llamadas se hicieron a la API, ni con qué parámetros.

Importa:

- La persona pulsa y ve el resultado esperado.
- La persona escribe y la lista se filtra.
- La API falla y aparece un mensaje de error.

Dos consecuencias que no se negocian:

- **Un elemento se localiza por rol y nombre accesible, nunca por texto.** El texto sirve para comprobar contenido. El detalle está en [style-rules/queries.md](style-rules/queries.md).
- **Nunca se comprueba un atributo propio de una librería,** como `data-state` o `data-orientation`. Se comprueba el atributo ARIA estándar que la persona percibe.

## El código de producto no se toca para poder probarlo

Si un componente necesita un contexto, un proveedor o una dependencia externa, la prueba se lo da, igual que hace producción. Son señales de una prueba mal montada, no de un código que haya que adaptar:

- Tipos más permisivos de lo que hace falta: `| undefined` o `| null` donde el valor siempre está.
- Un encadenamiento opcional, `?.`, añadido solo porque la prueba no monta el entorno.
- Un atributo `data-testid`.
- Un comentario que explica por qué el código tolera un estado que en producción no ocurre.

**La excepción: dar nombre accesible.** Añadir `aria-label`, u otro atributo ARIA estándar, a un elemento interactivo que no tiene nombre accesible sí está permitido, aunque el motivo inmediato sea localizarlo en una prueba. Le sirve a quien usa un lector de pantalla. La condición es que describa de verdad lo que hace el elemento, y que el texto salga del fichero de textos, no de un literal.

## No se prueba lo que no es nuestro

No se prueban el navegador, el framework ni las librerías. Se prueban nuestras decisiones y nuestro código: que los usa bien y que trata los errores que devuelven.

De ahí sale qué se simula y qué no. La frontera es el punto donde nuestro código toca el mundo de fuera:

| Qué | Se simula |
|---|---|
| La red | Sí, entera, a nivel de HTTP y contra el contrato de la API |
| Los módulos del framework que tocan la navegación o el entorno | Sí, enteros |
| Nuestros componentes | No. Se pintan de verdad |
| Nuestros hooks, el modelo y el papel de datos | No. Se usan de verdad |

## El ciclo, a nivel de página

```
1. ROJO:      escribir la prueba de la página. Falla: la página no existe.
2. VERDE:     escribir lo mínimo para que pase.
3. REORDENAR: sacar la lógica al modelo, al papel de datos y a las vistas.
              La prueba de la página no se rompe nunca en este paso.
```

Funciona porque la prueba mira el comportamiento y no la estructura. Por eso se puede reordenar sin miedo.

Si al reordenar aparece un componente UI, se extrae al `ui/` de su recorrido y la prueba de la página vuelve a pasar. Llega al paquete cuando lo usa una segunda pantalla. El ciclo está en [ui-component-unit-tests.md](ui-component-unit-tests.md).

**El ciclo no lo atrapa todo.** Una consulta por texto va a rojo y después a verde igual de bien que una por rol. El ciclo obliga a que el elemento exista, no a que se pueda localizar por rol y nombre. Ese paso lo das tú a propósito, o no ocurre.

## De dónde salen los datos de una página

La frontera de una prueba de fuera adentro es la persona, no la red. No hace falta que la red simulada sirva el primer dato: hace falta que la prueba observe lo que la persona ve, haya llegado como haya llegado.

Aquí conviven las dos formas de pedir datos de `docs/agents/web.md`: la página pública, que pide su dato en el servidor, y la página con sesión, que lee de la API desde el navegador. Cada una tiene su forma correcta de pintarse en una prueba. Está en [patterns/render.md](patterns/render.md).

La regla ya vale: **se usa la forma que refleja cómo funciona la página en producción.** No se mueve una petición al navegador para que la prueba sea más «pura», ni se esquiva una petición que la página hace de verdad.

En las dos formas, la red simulada garantiza lo mismo: ninguna llamada llega a una API de verdad durante las pruebas.

## Lo que no se hace: comprobar la red por dentro

Contar las llamadas a la API, o mirar los parámetros de cada petición, no es probar de fuera adentro: la persona no ve eso.

```tsx
// ❌ Por dentro: la persona no ve las peticiones
expect(requests).toHaveLength(1)
expect(requests[0].city).toBe('Bilbao')

// ✅ De fuera adentro: la persona ve el campo y la lista
const cityFilter = screen.getByRole('searchbox', { name: /ciudad/i })
expect(cityFilter).toHaveValue('Bilbao')
const board = screen.getByRole('list', { name: /se busca en bilbao/i })
const bassHead = within(board).getByText('Cabezal de bajo')
expect(bassHead).toBeInTheDocument()
const drumKit = within(board).queryByText('Base de batería')
expect(drumKit).not.toBeInTheDocument()
```

Si una regresión hace una llamada de más y enseña un dato equivocado, la prueba de lo que se ve lo detecta igual.

**La excepción: la dirección.** Cuando la prueba comprueba, a propósito, que la dirección del navegador cambia, sí se mira la navegación. La dirección la ve la persona en la barra.

## Resumen

| Concepto | Qué es | Qué implica |
|---|---|---|
| De fuera adentro | La prueba se escribe desde quien lo usa | Se comprueba lo que se ve, no lo de dentro |
| Lo que no es nuestro | No se prueban el navegador ni las librerías | Se simula la frontera y se usa de verdad lo propio |
| El ciclo | Rojo, verde, reordenar | Reordenar por dentro no rompe pruebas |
| El código de producto | No se toca para poder probarlo | La prueba monta el entorno. La excepción es el nombre accesible |
