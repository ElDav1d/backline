# Cómo se prueba una ruta

Una ruta, el `route.ts` o `route.tsx` de una carpeta de `app/`, no pinta nada: devuelve una imagen o hace algo. Se prueba de fuera adentro, como una página: a la página se la pinta y se mira lo que sale, y a la ruta se le hace la petición y se mira lo que devuelve. Lo decidió David el 22 de diciembre (pregunta 234 del plan).

## Cuándo, y cuándo no

La prueba de la web es la de la página: se pone en el sitio de quien la usa. La prueba de una ruta es la excepción, y solo vale para lo que ninguna página enseña. Lo decidió David el 22 de diciembre.

- **Si una persona lo ve o lo hace en una pantalla, se prueba desde la página,** aunque por debajo pase por una ruta. Lo que una ruta hace por una pantalla (guardar algo, regenerar algo) se prueba, siempre que se pueda, por lo que la pantalla enseña después.
- **La ruta se prueba cuando quien la usa no es una persona en una pantalla:** otra web que pide una imagen para enseñar un enlace, o el servidor que la llama. Ahí «el sitio de quien la usa» es la petición.
- **No se escribe una ruta para poder probar algo.** Una prueba de ruta solo existe junto a una ruta que el producto ya necesitaba.
- **Una regla que ya comprueba la prueba de una página no se repite en la de una ruta.**
- **Las rutas que pueden llevar pruebas están en una lista del lint,** `ROUTES_WITH_TESTS` en `apps/web/eslint.rules.ts`, y el lint rechaza la prueba de una ruta que no está en ella. Añadir una pide un ticket «Entorno:», y en él hay que justificar que ninguna página enseña lo que se quiere probar.

## Qué se mira

Lo que recibe quien está fuera: el estado, las cabeceras y el cuerpo. Nada del modelo se importa en la prueba: ni la función que decide el plazo, ni la que mide el texto. Si una regla del modelo no se ve en la respuesta, la prueba tiene que mirar más a fondo la respuesta, no abrir el modelo.

## Dónde va

En el `__tests__/` de la carpeta de la ruta, junto a su `route.ts` o `route.tsx`, con las mismas reglas que una prueba de página: `setupTests.ts`, `handlers.ts`, `mocks.ts` y `helpers.ts` propios, el nombre en inglés y una sola prueba por caso, sin `describe()`. Es un `.test.ts`, no `.test.tsx`: no pinta nada. La primera línea es `// @vitest-environment node`, porque la ruta corre en el servidor y no en un navegador.

La prueba solo importa la ruta de su carpeta, `../route`, desde su `helpers.ts`. Otra ruta, una página o el modelo los rechaza el lint.

## Cómo se hace la petición

Se llama a la función de la ruta, `GET` o `POST`, con una `Request` de verdad y los parámetros como los da Next, una promesa:

```ts
export function askForTheCard(wanted: string, now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return GET(new Request(`http://web.test/se-busca/${wanted}/tarjeta`), {
    params: Promise.resolve({ wanted }),
  })
}
```

- **La hora** se fija solo en `Date`, como en las páginas. Un plazo se prueba en su último instante y en el siguiente.
- **La red** va con MSW, como en una página: la ruta llama a la API desde el servidor, en la dirección de `API_URL`.
- **`setupTests.ts` se importa el primero** en el helper, antes de la ruta, y en la primera línea de cada fichero de prueba, antes que nada: así los dobles están puestos cuando se importa la ruta, sin depender de que otro fichero lo cargue a tiempo.
- **El orden de los pasos de una ruta** se comprueba apuntando en una lista, desde los dobles y la red simulada, qué pasó y en qué orden.

## Los dobles de Next

Los mismos de [next-mocks.md](next-mocks.md), enteros, y solo los que la ruta usa. Una ruta que pide su respuesta a la petición de quien llega usa `connection()` de `next/server`, que falla fuera de una petición de Next: el doble es `connection: () => Promise.resolve()`. Una ruta que expira lo guardado usa `revalidateTag` de `next/cache`: el doble es un espía, y la prueba comprueba con qué etiqueta se llamó.

## Cómo se mira una imagen

Una imagen es un cuerpo como otro. Si la regla es que un texto cabe, la prueba lee los píxeles de la respuesta con `@/testing/png` y mira hasta dónde llega la tinta de cada texto: ni se sale del marco, ni se queda corto cuando el texto es largo, ni crece cuando es corto. No se compara la imagen entera con una guardada: cambiaría con cualquier retoque de la tarjeta, y esa foto ya la guardan las historias.
