# La configuración de Vitest

Vive en un solo fichero, en la carpeta de la web.

**Esta página no copia su contenido.** Un fragmento copiado se queda viejo sin avisar, y acaba documentando como diseño algo que ya no es cierto. Aquí están las decisiones y su porqué. Los valores están en el fichero.

## Las decisiones

| Qué | Cómo queda | Por qué |
|---|---|---|
| El entorno | jsdom | La prueba de una página necesita un DOM |
| Los complementos | El de React y el que resuelve los alias de rutas de TypeScript | Es lo que pide la guía de Next.js para Vitest |
| Las funciones globales | Apagadas, que es el valor por defecto | Cada fichero importa de `vitest` lo que usa: `it`, `expect`, `vi`, `beforeEach` |
| El aislamiento entre ficheros | Encendido, que es el valor por defecto | Un doble de un módulo no se cuela en otro fichero |
| La zona horaria | Fija, `Europe/Madrid`, puesta antes de que arranque nada | Las fechas tienen que dar lo mismo en cualquier máquina, y en la zona de quien usa el producto |
| La preparación global | Un fichero, cargado con `setupFiles` | Está en [global-setup.md](global-setup.md) |
| La base de la API | Una variable de entorno de prueba | El cliente de la API y `handlers.ts` leen la misma |

## La zona horaria: por qué no es UTC

El producto vive de fechas: la del concierto, la fecha límite, la reconfirmación. Si las pruebas corren en UTC, que es lo habitual en la CI, un fallo que solo aparece al cruzar la medianoche con un desfase horario no se ve nunca. Y si corren en la zona de cada máquina, una prueba pasa en un sitio y falla en otro.

Por eso es fija y no es UTC.

## El aislamiento: por qué no se apaga

Apagarlo hace que todos los ficheros compartan un solo registro de módulos. Es más rápido, y trae un fallo que no se ve leyendo una prueba suelta: un `vi.mock()` solo surte efecto si su fichero es el primero en importar ese módulo.

La señal es una prueba que **pasa sola y falla en la suite entera,** con un error de red o con un espía que tiene cero llamadas.

Se queda encendido. Si un día la suite es lenta de verdad, se decide con una medida delante.

## La limpieza al acabar cada prueba

Con las funciones globales apagadas, Testing Library no limpia sola lo pintado. Se hace a mano, en el `afterEach` de `setupTests.ts`, y **en este orden:**

```ts
afterEach(() => {
  cleanup() // lo primero: desmonta lo pintado y corta lo que tenga a medias
  server.resetHandlers()
  vi.restoreAllMocks()
})
```

`cleanup()` va primero porque un componente puede tener una petición a medias. Si la red simulada se restablece antes, esa petición sale cuando ya no hay quien la atienda, y la prueba siguiente falla por algo que no es suyo.

## Lo que Vitest no puede probar aquí

- **Un componente de servidor asíncrono.** Lo dice la guía de Next.js, y remite a las pruebas de extremo a extremo. Qué se hace con las páginas públicas está en [../patterns/render.md](../patterns/render.md).
- **La navegación de verdad.** El enrutador de Next.js no corre en jsdom. Se sustituye, como dice [../patterns/next-mocks.md](../patterns/next-mocks.md).

## Sin comprobar

Se resuelven en el esqueleto de la web, que es el ticket que monta esta configuración:

- Que una petición con una dirección relativa funcione en jsdom. Si no, la base de la API en las pruebas es una dirección completa.
- Que la librería de textos no pida un ajuste propio en esta configuración.

Fuentes, leídas el 8 de diciembre de 2026: [la guía de Next.js para Vitest](https://nextjs.org/docs/app/guides/testing/vitest) y [la configuración de Vitest](https://vitest.dev/config/).
