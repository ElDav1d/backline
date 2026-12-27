# Lo que vigila la CI en el paquete de componentes UI

`pnpm check:web` lanza las pruebas de la web con su cobertura y, después, `apps/web/check-ui-package.ts`, que mira que `packages/ui` guarde solo lo que usan las pantallas (pregunta 146 del plan), que sus componentes no acepten `className` ni `style` y que ningún componente se repita en el `ui/` de dos recorridos. Falla en estos casos, y dice el componente, la línea o la historia:

| Qué falla | Qué mira | Cómo se arregla |
|---|---|---|
| Un componente del paquete que no importan dos recorridos | Los `import` del código de `src/features/`, sin sus pruebas ni sus historias, y los de otro componente del paquete, que cuentan como un recorrido más. Un componente es cada función con mayúscula que exporta una entrada de `exports` de `packages/ui/package.json` | Si lo usa un solo recorrido, baja al `ui/` de ese recorrido, sin sus pruebas unitarias ni sus historias. Si no lo usa ninguno, se borra |
| Una rama o una función del paquete que no recorre ninguna prueba de la web | La cobertura del código de `packages/ui/src`, medida con las pruebas de la web. Las del paquete no cuentan | Si una página usa ese estado, falta la prueba de esa página: se escribe. Si no lo usa ninguna, sobra: se quita del componente, con su historia |
| Una historia del paquete que ninguna prueba de la web pinta igual | Las propiedades con que las pruebas de la web pintan cada componente, frente a los `args` de la historia y los de su fichero | Igual que la anterior: falta la prueba de la página, o la historia y su estado sobran |
| Un componente de `ui/` con el mismo nombre en dos recorridos | Los ficheros `src/features/*/ui/*.tsx`, sin pruebas ni historias: cada función con mayúscula que exportan. `ButtonLink` queda fuera | Sube a `packages/ui`, como dice el ciclo de `docs/agents/testing/web/ui-component-unit-tests.md` |
| Un componente del paquete que acepta `className` o `style` | Las propiedades de cada componente que exporta una entrada de `exports` | Se quita la propiedad y se pide la variante por una propiedad de valores cerrados, que sale a un atributo `data-` |

- **Una prueba pinta un componente como su historia** si, para cada `arg` de la historia, una propiedad de valores cerrados, como una variante o un sí o no, tiene el mismo valor, y cualquier otra, como un texto o una función, está en las dos o falta en las dos. `null`, `false` y el texto vacío cuentan como que falta. Los textos no tienen que coincidir.
- **El componente de una historia** es el del elemento raíz de su `render`, si lo tiene; si no, el `component` de los metadatos del fichero; y solo si no hay ninguno de los dos, el nombre del fichero. Una historia con `render` se compara con los atributos de ese elemento, no con los `args` del fichero. Una historia quita un `arg` del fichero con `undefined`.
- **Un estado que no es una propiedad, como el foco o el pulsado,** pasa si alguna prueba pinta el componente con los mismos `args` que su historia.
- **Los `args` de una historia se escriben como literales.** La comprobación los lee sin ejecutar el fichero, y un valor que no es literal cuenta solo por estar.
- **Lo que pintan las pruebas lo apunta `src/testing/ui-renders.ts`,** en `coverage/ui-renders/`, y la cobertura queda en `coverage/coverage-final.json`. Para repetir solo esta parte, dentro de `apps/web/`: `pnpm vitest run --coverage && node check-ui-package.ts`.
- **Las herramientas del paquete quedan fuera de la cobertura:** sus tokens, la comparación de estados y la medida del toque. Lo dice `apps/web/vitest.config.ts`.
