# La web por dentro

Cómo está ordenado el código de la web y qué puede importar cada parte. El razonamiento está en `docs/adr/0004-next-solo-presenta.md` y `docs/adr/0007-hexagonal-en-el-servidor-capas-en-la-web.md`.

## La web solo presenta

- **No hay lógica de negocio, ni acceso a la base de datos, ni acciones de servidor.** Todo dato pasa por la API.
- **El navegador solo habla con el dominio de la web,** que reenvía las llamadas a la API.
- **Ningún dato privado se pinta en el servidor de la web.**

## Dos formas de pedir datos

| Dónde | Cómo |
|---|---|
| Páginas públicas: el «se busca» y el tablón | Se renderizan en el servidor, con caché |
| Pantallas con sesión | Leen de la API desde el navegador, con la caché de datos guardada en el dispositivo |

- **Una página pública:** la ruta, asíncrona y fina, pide el dato en el servidor y se lo pasa a la pantalla, que no es asíncrona. La función que pide el dato está en el papel de datos y guarda en caché, con `cacheLife`. Si la página se genera al compilar, como la de ejemplo, con `'use cache'`. Si su dirección lleva un dato y se genera al pedirla, como la de un «se busca», con `'use cache: remote'`, la caché compartida: la de `'use cache'` vive en la memoria de cada proceso del servidor, y donde se despliega la web un proceso se apaga cuando no hay tráfico (pregunta 215 del plan).
- **La ruta de una página pública importa de la entrada `public.ts` del recorrido,** no de su índice. Por el índice cargaría también la caché de datos de las pantallas con sesión, que no usa.
- **Una pantalla con sesión vive bajo `app/(session)/`,** cuyo layout monta la caché de datos guardada en el dispositivo. Su ruta la envuelve en `BrowserOnly`: el servidor no sabe qué hay guardado en el dispositivo, y React no podría hidratarla.
- **El navegador llama a la API en `/api/…`,** y `proxy.ts` lo reenvía a `API_URL`, con la dirección de quien usa la web. El servidor de la web llama a `API_URL` directamente.
- **Abrir cualquier página despierta la API:** el layout raíz lanza una llamada de fondo.

## El peso de las páginas públicas

- **`pnpm check:web` compila la web y suma el JavaScript, con gzip, que carga cada página pública:** `/ejemplo`, `/privacidad`, el «se busca» y su respuesta. Falla si alguna pasa del tope. Lo hace `apps/web/check-page-weight.ts`, con las páginas y el tope en `apps/web/page-weight.ts`. Compila contra una API de pega que solo contesta la salud: no necesita la API.
- **El tope es de 170 KB, y es provisional.** El punto de partida son los 134 KB de `/ejemplo` del plan; hoy la más pesada, la respuesta, pesa 150 KB. Lo confirma David.
- **Una página pública nueva se añade a `PUBLIC_ROUTES`.** Si una cambia de dirección, también: la comprobación falla si la compilación no da el peso de una de las listadas.
- **Si falla,** la salida dice qué página y cuánto carga. Lo que suele pesar es una dependencia nueva en el layout raíz o en una pantalla pública.

## Los tipos de la API

- **Se generan del contrato,** en `src/shared/api/schema.ts`, y no se editan a mano.
- **`pnpm contract:api`, desde la raíz, regenera el contrato y estos tipos.**
- **`pnpm check:web` falla si no coinciden con el contrato,** y la CI la lanza también cuando una PR cambia el contrato.

## Los cuatro papeles de un recorrido

Cada recorrido es la carpeta de una funcionalidad, `src/features/<recorrido>/`, y es un corte vertical: sus datos, su modelo, sus vistas y, cuando una vista extrae un componente, su `ui/`, con la pantalla que los junta. Lo de cada pantalla vive en su carpeta, como dice la sección siguiente. **Las pruebas de sus páginas no viven allí:** viven junto a la página de cada dirección, en un `__tests__/` al lado de su `page.tsx`, y pintan esa página. Está en `docs/agents/testing/web/file-organization/index.md`.

Los papeles de un recorrido:

| Papel | Qué hace | Qué no puede hacer |
|---|---|---|
| Datos | Es el único que conoce la API: las llamadas con sus tipos generados, las claves de la caché y qué se guarda en el dispositivo | Pintar nada |
| Modelo | TypeScript sin React: convierte el dato de la API en lo que enseña la pantalla, y valida los formularios | Importar React o llamar a la red |
| Vistas | Componentes que lo reciben todo por propiedades, con una historia por estado | Pedir datos |
| `ui/` | Los componentes de vista extraídos de una vista, en `features/<recorrido>/ui/`. Lo reciben todo por propiedades. Importan solo componentes de `packages/ui` y otros de su `ui/` | Importar modelo, datos, pantalla o vistas |
| Pantalla | Junta los otros tres. Es el único sitio con hooks de datos. Es lo que se llama `*Screen.tsx` o `use*.ts` dentro de la carpeta de una pantalla | Tener lógica propia |

- **Tener lógica propia incluye decidir dentro de una propiedad.** Una comparación, una negación, un `&&`, un `||` o un `??` en una propiedad de una pantalla no se escribe, tampoco dentro de una llamada, un array o un objeto: la decide una función pura del modelo, con nombre, y la pantalla la llama. Lo comprueba `backline/screen-property-does-not-decide`, que ningún comentario puede saltarse.
- **Solo se exime la función que se pasa para llamarla después:** la que es el valor directo de la propiedad, `onChange={(x) => …}`, o el valor directo de una propiedad de un objeto literal dentro de ella, `back={{ onGo: () => … }}`. En cualquier otra la regla mira dentro: la invocada en el acto, `a={(() => x ?? 'n')()}`, y la que se pasa a `map`, a `filter` o a cualquier otra llamada, `a={list.map((v) => v ?? '')}`. Un trozo de JSX dentro de la propiedad no se mira como parte de ella: cada una de sus propiedades se comprueba por su cuenta.

```tsx
// Antes: la pantalla decide dentro de la propiedad
<DealDeclineView terms={read.data?.kind === 'open' ? read.data.deal.terms : null} />

// Después: la pantalla llama a una función del modelo
<DealDeclineView terms={declineShownOf(read.data)} />
```

La regla de importación, que comprueba la CI:

- La ruta importa a la pantalla y, en una página pública, la función que pide su dato en el servidor.
- La pantalla importa a datos, modelo y vistas.
- Las vistas importan al modelo, a los componentes UI del paquete y al `ui/` de su recorrido.
- El `ui/` de un recorrido importa solo componentes de `packages/ui` y otros ficheros de su `ui/`.
- El modelo no importa a nadie.
- Un recorrido solo importa de otro a través de su índice. El `ui/` de un recorrido no cuenta: un componente que vive allí no se importa desde fuera, tampoco por el índice. Una segunda pantalla lo copia a su `ui/` mientras trabaja, y el commit que termina ya lo ha subido al paquete: dos copias con el mismo nombre no pasan `pnpm check:web`.

Los papeles aparecen cuando hacen falta: una pantalla sin datos no tiene papel de datos. La regla de importación vale siempre.

## Una carpeta por pantalla

Decidido el 22 de diciembre de 2026, en la pregunta 238 del plan. La arquitectura no cambia: no hay puertos ni casos de uso (ADR 0007), cada recorrido tiene un índice como única frontera y los exports llevan nombre. Lo que cambia es dónde vive cada fichero.

- **Lo que es de una sola pantalla vive en su carpeta:** su pantalla, su vista, las historias de la vista, su CSS, los componentes de vista que solo usa ella y el hook que la coordina. La carpeta se llama como la pantalla, en inglés y con guiones: `DayScreen.tsx` vive en `day/`.
- **Lo que usan varias pantallas del recorrido se queda en la carpeta de su papel,** en la raíz del recorrido: `data/`, `model/`, `ui/` y `views/`. `views/` queda solo para las partes de vista que comparten varias pantallas, como `WantedTerms.tsx`, y para el CSS que comparten.
- **El modelo y los datos no bajan a la carpeta de la pantalla:** siguen en `model/` y en `data/` del recorrido, aunque los use una sola. Así no cambia dónde miran los mutantes ni el vocabulario.
- **En la raíz de un recorrido solo hay carpetas, `index.ts` y `public.ts`.**
- **Vale para todos los recorridos,** también los de una sola pantalla: una sola forma.

```
features/gig-sheet/
├── index.ts
├── data/                 lo que usan varias pantallas
├── model/
├── ui/
├── views/                partes de vista compartidas: WantedTerms.tsx
├── day/
│   ├── DayScreen.tsx
│   ├── DayView.tsx
│   ├── DayView.stories.tsx
│   ├── DayCarry.tsx      lo que antes era `carryBlock`
│   └── day.module.css
└── load-list/
    └── …
```

Dentro de la carpeta de una pantalla, el papel lo dice el nombre del fichero: `*Screen.tsx` y los hooks `use*.ts` son la pantalla; todo lo demás es vista. La regla de importación de la sección anterior no cambia: solo cambia cómo sabe el lint qué papel tiene un fichero.

### La pantalla no declara funciones

- **Un fichero `*Screen.tsx` declara su componente y nada más.** Lo que convierte el dato en lo que se enseña es una función pura y vive en `model/`.
- **Lo que sale al modelo no recibe prueba unitaria** (`docs/agents/testing/web/model-unit-tests.md`): lo cubre la prueba de la página, y entra en los mutantes.
- **El modelo no importa a nadie,** ni la vista: el tipo de lo que enseña una vista lo declara el modelo, y la vista lo importa de allí.

### Una función dentro de un componente no devuelve JSX

- **Lo que pinta un trozo de la vista es un componente con nombre, en su fichero,** en la carpeta de su pantalla. Recibe por propiedades lo que antes tomaba del cierre.
- **Una función flecha dentro del componente sigue valiendo para decidir un valor,** como pide la regla de los ternarios: `pieceError`, `failedMessage`.
- **La función que se pasa a un `map` no cuenta.**

### Un componente de `ui/` no se repite en dos recorridos

- **Dos recorridos no tienen en su `ui/` un componente con el mismo nombre.** Es la señal de que ya lo usa una segunda pantalla y le toca subir a `packages/ui`, como dice el ciclo de `docs/agents/testing/web/ui-component-unit-tests.md`. `ButtonLink` es la única excepción, hasta que su ficha (#364) lo deje subir.
- **Un dibujo de `contract-photo/pictograms/` se escribe una sola vez.** Un pictograma lleva `aria-hidden="true"` en su SVG. Los que usan dos recorridos o un componente del paquete están en `ui/pictograms`; los que usa un solo recorrido, en el `Pictograms.tsx` de su `ui/`.

### Los índices

- **No hay más índice que el del recorrido,** con `public.ts` para las páginas públicas. Ni `export *`, ni un índice por carpeta, ni índices en `shared/`.
- **Los exports llevan nombre:** no hay `export default` fuera de lo que Next exige en `app/`.

Lo comprueba ESLint, con `backline/journey-root-only-folders` (la raíz de un recorrido), `backline/screen-declares-only-its-component` (la pantalla), `backline/screen-property-does-not-decide` (la decisión en una propiedad) y `backline/no-jsx-function-in-component` (la función que devuelve JSX, también en el paquete de componentes UI). Los índices se cumplen ya y no tienen lint. Cada mensaje dice dónde está la regla.

## Dónde va cada cosa

| Qué es | Dónde va |
|---|---|
| Un hook que pide o cambia datos del servidor | En el papel de datos del recorrido |
| Un hook que coordina una pantalla | En la carpeta de la pantalla, con su nombre `use*.ts` |
| Un hook de comportamiento de interfaz, sin datos | Junto a su vista. Si es de un componente UI, en el paquete de componentes UI |
| Un hook que usan varios recorridos, como la sesión | En lo compartido |
| Una utilidad pura | Junto a quien la usa. Sube a lo compartido cuando la necesita un segundo recorrido |

- **El modelo no tiene hooks.** Si una lógica necesita estado de React, el hook vive junto a la pantalla y llama a funciones puras del modelo.
- **No hay ficheros `utils` ni carpetas `helpers`.** Cada fichero compartido se llama por su tema.

## Dónde vive cada estado

| Estado | Dónde vive |
|---|---|
| Lo que viene del servidor | En la caché de datos, y solo ahí. No hay almacén global |
| Qué se está mirando y con qué filtros | En la dirección |
| Un formulario a medias | En el formulario |
| Abierto o cerrado, pestaña activa | En el componente |
| Quién soy | En una consulta más: la sesión |

## Las reglas

- **La web no decide permisos.** La API dice qué acciones tiene permitidas quien mira, y la web enseña u oculta botones con ese dato. Si una función del modelo decide si alguien puede hacer algo, está en el lado equivocado.
- **Una pantalla nueva pone su título de pestaña** con `TabTitle`, de `src/shared/tab-title/`: junto a su barra de arriba y con el mismo valor, `<TabTitle bar={…} />`, o `<TabTitle />` si la barra no tiene título. Ninguna comprobación avisa si falta. El título no se pone en el `metadata` del layout raíz: serían dos `<title>`, y el guion de la demo falla.
- **Ningún texto se escribe dentro de un componente.** Los textos viven en un fichero por idioma.
- **Un texto dice lo que le pasa a quien lo usa, nunca lo que pasa detrás.** Sin «servidor», «API», «sincronizar» ni códigos de error: «Abriendo la hoja. La primera vez puede tardar un minuto», y no «Despertando el servidor». El criterio está en `docs/discovery/04-direccion-visual.md`, «Cómo no habla».
- **Las fechas, las horas y los plurales** salen de funciones que reciben el idioma.
- **Las direcciones en castellano no llevan prefijo de idioma.**
- **Un componente UI es una pieza del sistema de diseño, como el botón o el campo de texto. No sabe nada del dominio, ni de los datos, ni del framework.** Lo que junta componentes UI para enseñar un trato es una vista de su recorrido.
- **Un componente UI no se implementa por adelantado, y no llega al paquete antes de tiempo.** Nace en la vista de la primera pantalla que lo necesita, se extrae al `ui/` de su recorrido al reordenar y sube a `packages/ui` cuando lo usa una segunda pantalla. El ciclo está en `docs/agents/testing/web/ui-component-unit-tests.md`.
- **Solo se usan tokens semánticos.** Ningún color, espacio ni tamaño se escribe a mano: solo en `packages/ui/src/tokens/tokens.css`. En el CSS lo comprueba Stylelint, en la web y en el paquete, con `packages/ui/stylelint.config.js`, que dice también qué pasa sin token.
- **Navegar es un enlace, nunca un botón.** Ir a una dirección se hace con un enlace. Un botón es para una acción, aunque después de hacerla navegue.

## Los estilos

Decidido el 19 de diciembre de 2026, en la pregunta 195 del plan. Antes eran CSS plano global, con clases tipo BEM y nada que impidiera que dos ficheros usaran la misma clase.

- **Cada fichero de estilos de un componente o una pantalla es un `*.module.css`,** y su componente lo importa como `styles` y usa `styles.<clase>`. Las únicas hojas globales son los tokens y las fuentes. Una clase de un módulo es solo de ese módulo: por eso dos ficheros ya no chocan.
- **Las clases nombran la estructura:** `.root`, `.label`, `.icon`. Sin `--` ni `__`, y sin empezar por `is`, `has` o `active`. Stylelint lo rechaza en los `*.module.css`, y rechaza también `:global`.
- **El estado no va en la clase.** Un estado con atributo de accesibilidad se selecciona por él: `[aria-invalid='true']`, `[aria-disabled='true']`, `[aria-checked='true']`. Los demás, por un atributo `data-` que sale de una propiedad con un conjunto cerrado de valores: `data-variant={variant}` y `.root[data-variant='primary']`. Así el estado se lee igual en el CSS, en el DOM y en las pruebas, y no hay dos formas de decirlo.
- **`className` es solo un acceso al módulo,** como `className={styles.root}`. ESLint rechaza una cadena, una plantilla, un ternario o una concatenación, y rechaza importar `clsx`, `classnames`, `class-variance-authority` y `tailwind-merge`. Con el estado en atributos no hay nada que componer.
- **Un componente UI no acepta `className` ni `style`.** Las variantes se piden por propiedades. `check-ui-package.ts` falla si un componente que exporta el paquete los acepta.
- **Una pantalla no toca las clases de un componente que no es suyo,** porque son del módulo de ese componente. Si necesita seleccionarlo, lo hace por su elemento o por su papel: `> header`, `> [role='group']`, `:has([data-kind])`. Un módulo solo admite selectores que lleven al menos una clase propia: `.screen > header`, no `header`.
- **Por qué van al lint y a las comprobaciones y no solo aquí:** los agentes casi nunca abren la guía de su parte (medido en el #231). Cada mensaje de error dice dónde está la regla.

## Los ternarios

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

## Los `?.` y los `??`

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

## Lo que vigila la CI en el paquete de componentes UI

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

## Los nombres

El código va en inglés, con los nombres de la sección «En el código» de `GLOSSARY.md`. Los textos de la interfaz y las direcciones públicas van en castellano, con las palabras del glosario.

Un sinónimo prohibido lo rechaza el lint, en todo nombre que declara el código y en el de cada fichero y carpeta, también en `packages/ui`. `request` y `response` conservan su sentido de HTTP solo en el papel de datos, en `src/shared/api/` y en las pruebas. `event` conserva su sentido de evento de la interfaz en toda la web salvo en `model/`, en `data/` y en `src/shared/api/`, y en todo `packages/ui`: vale `onClick={(event) => …}` en una vista y `userEvent` en un `helpers.ts`. Una palabra compuesta sigue la misma regla.

## Saltarse una regla

Una regla del lint se salta solo en una línea, con un comentario que la nombra y dice por qué detrás de ` -- `. El lint rechaza el que no nombra la regla o no dice por qué, y el que la configura, como `/* eslint <regla>: off */`. Tres no se saltan nunca: `backline/no-nested-ternary`, `backline/readable-nullish` y `backline/screen-property-does-not-decide`. Vale igual en `packages/ui`.

```ts
// eslint-disable-next-line no-restricted-globals -- la sonda de salud no pasa por la caché de datos
void fetch('/api/health')
```

En el CSS es igual, con el comentario de Stylelint:

```css
/* stylelint-disable-next-line unit-disallowed-list -- oculto a la vista, pero lo lee un lector de pantalla */
width: 1px;
```

## Leer sin cobertura

Cómo se guarda lo ya abierto para leerlo sin señal, qué está comprobado y qué no, en `docs/agents/offline.md`.

## Arrancarla

- **`API_URL=http://localhost:8000 pnpm dev`,** dentro de `apps/web/`, con la API escuchando en esa dirección. Sin `API_URL` la web arranca, pero falla cada llamada a `/api/…`.
- **Next.js cambia mucho entre versiones.** La guía de la versión fijada está en `apps/web/node_modules/next/dist/docs/`. Léela antes de usar una API de Next.js.

## Si algo no encaja

Si un ticket parece pedir algo que contradice esta guía o un ADR, no lo resuelvas por tu cuenta. Déjalo comentado en el ticket y ponle la etiqueta `agent-stuck`.
