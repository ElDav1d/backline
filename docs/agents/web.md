# La web por dentro

Cómo está ordenado el código de la web y qué puede importar cada parte. El razonamiento está en `docs/adr/0004-next-solo-presenta.md` y `docs/adr/0007-hexagonal-en-el-servidor-capas-en-la-web.md`.

## La web solo presenta

- **No hay lógica de negocio, ni acceso a la base de datos, ni acciones de servidor.** Todo dato pasa por la API.
- **El navegador solo habla con el dominio de la web,** que reenvía las llamadas a la API.
- **Ningún dato privado se pinta en el servidor de la web.**

## Dos formas de pedir datos

| Dónde                                       | Cómo                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| Páginas públicas: el «se busca» y el tablón | Se renderizan en el servidor, con caché                                             |
| Pantallas con sesión                        | Leen de la API desde el navegador, con la caché de datos guardada en el dispositivo |

- **Una página pública:** la ruta, asíncrona y fina, pide el dato en el servidor y se lo pasa a la pantalla, que no es asíncrona. La función que pide el dato está en el papel de datos y guarda en caché, con `'use cache'` y `cacheLife`.
- **La ruta de una página pública importa de la entrada `public.ts` del recorrido,** no de su índice. Por el índice cargaría también la caché de datos de las pantallas con sesión, que no usa.
- **Una pantalla con sesión vive bajo `app/(session)/`,** cuyo layout monta la caché de datos guardada en el dispositivo. Su ruta la envuelve en `BrowserOnly`: el servidor no sabe qué hay guardado en el dispositivo, y React no podría hidratarla.
- **El navegador llama a la API en `/api/…`,** y `proxy.ts` lo reenvía a `API_URL`, con la dirección de quien usa la web. El servidor de la web llama a `API_URL` directamente.
- **Abrir cualquier página despierta la API:** el layout raíz lanza una llamada de fondo.

## Los tipos de la API

- **Se generan del contrato,** en `src/shared/api/schema.ts`, y no se editan a mano.
- **`pnpm contract:api`, desde la raíz, regenera el contrato y estos tipos.**
- **`pnpm check:web` falla si no coinciden con el contrato,** y la CI la lanza también cuando una PR cambia el contrato.

## Los cuatro papeles de un recorrido

Cada recorrido es una carpeta, y dentro tiene cuatro papeles:

| Papel    | Qué hace                                                                                                                      | Qué no puede hacer               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Datos    | Es el único que conoce la API: las llamadas con sus tipos generados, las claves de la caché y qué se guarda en el dispositivo | Pintar nada                      |
| Modelo   | TypeScript sin React: convierte el dato de la API en lo que enseña la pantalla, y valida los formularios                      | Importar React o llamar a la red |
| Vistas   | Componentes que lo reciben todo por propiedades, con una historia por estado                                                  | Pedir datos                      |
| Pantalla | Junta los otros tres. Es el único sitio con hooks de datos                                                                    | Tener lógica propia              |

La regla de importación, que comprueba la CI:

- La ruta importa a la pantalla y, en una página pública, la función que pide su dato en el servidor.
- La pantalla importa a datos, modelo y vistas.
- Las vistas importan al modelo, al `ui/` de su recorrido y a los componentes UI.
- El `ui/` de un recorrido es donde vive un componente UI hasta que lo usa una segunda pantalla. Importa solo componentes UI y otros ficheros de su `ui/`.
- El modelo no importa a nadie.
- Un recorrido solo importa de otro a través de su índice.

Los papeles aparecen cuando hacen falta: una pantalla sin datos no tiene papel de datos. La regla de importación vale siempre.

## Dónde va cada cosa

| Qué es                                             | Dónde va                                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Un hook que pide o cambia datos del servidor       | En el papel de datos del recorrido                                                 |
| Un hook que coordina una pantalla                  | Junto a la pantalla                                                                |
| Un hook de comportamiento de interfaz, sin datos   | Junto a su vista. Si es de un componente UI, en el paquete de componentes UI       |
| Un hook que usan varios recorridos, como la sesión | En lo compartido                                                                   |
| Una utilidad pura                                  | Junto a quien la usa. Sube a lo compartido cuando la necesita un segundo recorrido |

- **El modelo no tiene hooks.** Si una lógica necesita estado de React, el hook vive junto a la pantalla y llama a funciones puras del modelo.
- **No hay ficheros `utils` ni carpetas `helpers`.** Cada fichero compartido se llama por su tema.

## Dónde vive cada estado

| Estado                                | Dónde vive                                              |
| ------------------------------------- | ------------------------------------------------------- |
| Lo que viene del servidor             | En la caché de datos, y solo ahí. No hay almacén global |
| Qué se está mirando y con qué filtros | En la dirección                                         |
| Un formulario a medias                | En el formulario                                        |
| Abierto o cerrado, pestaña activa     | En el componente                                        |
| Quién soy                             | En una consulta más: la sesión                          |

## Las reglas

- **La web no decide permisos.** La API dice qué acciones tiene permitidas quien mira, y la web enseña u oculta botones con ese dato. Si una función del modelo decide si alguien puede hacer algo, está en el lado equivocado.
- **Ningún texto se escribe dentro de un componente.** Los textos viven en un fichero por idioma.
- **Un texto dice lo que le pasa a quien lo usa, nunca lo que pasa detrás.** Sin «servidor», «API», «sincronizar» ni códigos de error: «Abriendo la hoja. La primera vez puede tardar un minuto», y no «Despertando el servidor». El criterio está en `docs/discovery/04-direccion-visual.md`, «Cómo no habla».
- **Las fechas, las horas y los plurales** salen de funciones que reciben el idioma.
- **Las direcciones en castellano no llevan prefijo de idioma.**
- **Un componente UI es una pieza del sistema de diseño, como el botón o el campo de texto. No sabe nada del dominio, ni de los datos, ni del framework.** Lo que junta componentes UI para enseñar un trato es una vista de su recorrido.
- **Un componente UI no se implementa por adelantado.** Nace en la vista de la primera pantalla que lo necesita y se extrae al paquete al reordenar, solo con lo que esa pantalla usa. El ciclo está en `docs/agents/testing/web/ui-component-unit-tests.md`.
- **Solo se usan tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano: solo en `packages/ui/src/tokens/tokens.css`. En el CSS lo comprueba Stylelint, en la web y en el paquete, con `packages/ui/stylelint.config.js`, que dice también qué pasa sin token.
- **Navegar es un enlace, nunca un botón.** Ir a una dirección se hace con un enlace. Un botón es para una acción, aunque después de hacerla navegue.

## Los nombres

El código va en inglés, con los nombres de la sección «En el código» de `GLOSSARY.md`. Los textos de la interfaz y las direcciones públicas van en castellano, con las palabras del glosario.

Un sinónimo prohibido lo rechaza el lint, en todo nombre que declara el código y en el de cada fichero y carpeta, también en `packages/ui`. `request` y `response` conservan su sentido de HTTP solo en el papel de datos, en `src/shared/api/` y en las pruebas. `event` conserva su sentido de evento de la interfaz en toda la web salvo en `model/`, en `data/` y en `src/shared/api/`, y en todo `packages/ui`: vale `onClick={(event) => …}` en una vista y `userEvent` en un `helpers.ts`. Una palabra compuesta sigue la misma regla.

## Saltarse una regla

Una regla del lint se salta solo en una línea, con un comentario que la nombra y dice por qué detrás de `--`. El lint rechaza el que no nombra la regla o no dice por qué. Vale igual en `packages/ui`.

```ts
// eslint-disable-next-line no-restricted-globals -- la sonda de salud no pasa por la caché de datos
void fetch('/api/health')
```

En el CSS es igual, con el comentario de Stylelint:

```css
/* stylelint-disable-next-line unit-disallowed-list -- oculto a la vista, pero lo lee un lector de pantalla */
width: 1px;
```

## Arrancarla

- **`API_URL=http://localhost:8000 pnpm dev`,** dentro de `apps/web/`, con la API escuchando en esa dirección. Sin `API_URL` la web arranca, pero falla cada llamada a `/api/…`.
- **Next.js cambia mucho entre versiones.** La guía de la versión fijada está en `apps/web/node_modules/next/dist/docs/`. Léela antes de usar una API de Next.js.

## Si algo no encaja

Si un ticket parece pedir algo que contradice esta guía o un ADR, no lo resuelvas por tu cuenta. Déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
