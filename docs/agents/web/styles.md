# Los estilos

Decidido el 19 de diciembre de 2026, en la pregunta 195 del plan. Antes eran CSS plano global, con clases tipo BEM y nada que impidiera que dos ficheros usaran la misma clase.

- **Cada fichero de estilos de un componente o una pantalla es un `*.module.css`,** y su componente lo importa como `styles` y usa `styles.<clase>`. Las únicas hojas globales son los tokens y las fuentes. Una clase de un módulo es solo de ese módulo: por eso dos ficheros ya no chocan.
- **Las clases nombran la estructura:** `.root`, `.label`, `.icon`. Sin `--` ni `__`, y sin empezar por `is`, `has` o `active`. Stylelint lo rechaza en los `*.module.css`, y rechaza también `:global`.
- **El estado no va en la clase.** Un estado con atributo de accesibilidad se selecciona por él: `[aria-invalid='true']`, `[aria-disabled='true']`, `[aria-checked='true']`. Los demás, por un atributo `data-` que sale de una propiedad con un conjunto cerrado de valores: `data-variant={variant}` y `.root[data-variant='primary']`. Así el estado se lee igual en el CSS, en el DOM y en las pruebas, y no hay dos formas de decirlo.
- **`className` es solo un acceso al módulo,** como `className={styles.root}`. ESLint rechaza una cadena, una plantilla, un ternario o una concatenación, y rechaza importar `clsx`, `classnames`, `class-variance-authority` y `tailwind-merge`. Con el estado en atributos no hay nada que componer.
- **Un componente UI no acepta `className` ni `style`.** Las variantes se piden por propiedades. `check-ui-package.ts` falla si un componente que exporta el paquete los acepta.
- **Una pantalla no toca las clases de un componente que no es suyo,** porque son del módulo de ese componente. Si necesita seleccionarlo, lo hace por su elemento o por su papel: `> header`, `> [role='group']`, `:has([data-kind])`. Un módulo solo admite selectores que lleven al menos una clase propia: `.screen > header`, no `header`.
- **Por qué van al lint y a las comprobaciones y no solo aquí:** los agentes casi nunca abren la guía de su parte (medido en el #231). Cada mensaje de error dice dónde está la regla.
