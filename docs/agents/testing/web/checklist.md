# La lista de antes de escribir la prueba de una página

Repásala antes de escribir, y otra vez antes de dar la prueba por buena.

## La preparación

- [ ] Hay `handlers.ts`, con un handler por cada dirección que usa la página
- [ ] Hay `mocks.ts`, con los datos tipados con los tipos del contrato
- [ ] Los datos traen también lo que la página no debe enseñar
- [ ] Hay `setupTests.ts`, con la red simulada, los dobles de Next que usa la página y la limpieza en su orden
- [ ] Cada fichero de prueba importa `./setupTests` en su primera línea
- [ ] `render` y lo demás salen del módulo compartido, no de Testing Library

## La prueba

- [ ] Compruebo lo que la persona ve y hace, no cómo está hecho
- [ ] Sin `describe()`
- [ ] Cada `it()` comprueba un solo comportamiento, y su nombre lo dice desde quien lo usa
- [ ] Localizo por rol y nombre accesible. El texto solo comprueba contenido
- [ ] La puerta de carga es por rol y nombre, nunca por texto
- [ ] Cada elemento está en una constante con nombre antes de usarlo
- [ ] Una comprobación negativa por texto está acotada con `within()`, y la he visto fallar
- [ ] Los valores esperados están escritos a mano
- [ ] Lo que llega después se espera con `findBy` o `waitFor`, con `await`
- [ ] El estado se comprueba por su atributo ARIA, no por una clase
- [ ] No compruebo llamadas a la API ni sus parámetros
- [ ] Un enlace lo compruebo por su `href`. Solo una acción que navega usa el espía

## Los helpers y las variantes

- [ ] Toda acción de la persona está en `helpers.ts`. La prueba no llama a `userEvent`
- [ ] Cada helper encuentra un elemento y actúa sobre él. No comprueba ni espera
- [ ] Ningún helper llama a otro
- [ ] Una variante de red es una función `with…()`. No hay `server.use()` dentro de un `it()`

## El código de producto

- [ ] No he tocado el código de producto para poder probarlo
- [ ] Si algo no tenía nombre accesible, se lo he dado con ARIA de verdad, y el texto sale del fichero de textos

## El fichero

- [ ] Se llama `{RouteName}.test.tsx` o `{RouteName}.{Aspecto}.test.tsx`, en inglés
- [ ] Si pasa de 12 pruebas o de unas 250 líneas, lo he partido por aspectos

**¿No cumples alguna? Vuelve atrás antes de seguir.** Cada línea tiene su página en [index.md](index.md).
