// The guard of «only semantic tokens» for the CSS of the UI package and of the
// web, whose check uses this file too: no colour, space or size is written by
// hand. Only the tokens file writes those values.
//
// What passes without a token: `0`, `100%`, `transparent`, `currentColor`, the
// keywords that are not a colour or a size (`none`, `inherit`, `auto`), and the
// width or height a media query asks about, where CSS takes no custom property.

const RULE =
  'un color, un espacio o un tamaño no se escribe a mano: sale de un token semántico. docs/agents/web.md, «Las reglas».'

// The message of each rule starts with what it found.
/** @param {...string} found */
const message = (...found) => `\`${found.join(': ')}\`: ${RULE}`

const LENGTHS = [
  ...['px', 'cm', 'mm', 'q', 'in', 'pt', 'pc'],
  ...['em', 'ex', 'ch', 'cap', 'ic', 'lh'],
  ...['rem', 'rex', 'rch', 'rcap', 'ric', 'rlh'],
  ...['', 's', 'l', 'd'].flatMap((viewport) =>
    ['w', 'h', 'i', 'b', 'min', 'max'].map((side) => `${viewport}v${side}`),
  ),
  ...['w', 'h', 'i', 'b', 'min', 'max'].map((side) => `cq${side}`),
]

// A word of a value, and not a piece of a longer name such as
// `var(--font-size-small)`.
/** @param {string} list */
const words = (list) => new RegExp(`(?<![\\w-])(${list})(?![\\w-])`, 'i')

const SYSTEM_COLOURS = words(
  'AccentColor|AccentColorText|ActiveText|ButtonBorder|ButtonFace|ButtonText|Canvas|CanvasText|Field|FieldText|GrayText|Highlight|HighlightText|LinkText|Mark|MarkText|SelectedItem|SelectedItemText|VisitedText',
)

const STYLES = 'docs/agents/web/styles.md, «Los estilos»'

// A class names structure and nothing else: no `--`, no `__`, and no word of
// state at the start. The state goes in an attribute.
const STRUCTURE_ONLY = '^(?!.*(--|__))(?!(is|has|active)([A-Z_-]|$))'

export default {
  ignoreFiles: ['src/tokens/tokens.css'],
  overrides: [
    {
      files: ['**/*.module.css'],
      rules: {
        'selector-class-pattern': [
          STRUCTURE_ONLY,
          {
            resolveNestedSelectors: true,
            message: (/** @type {string} */ name) =>
              `\`${name}\`: una clase nombra la estructura (\`.root\`, \`.label\`), sin \`--\` ni \`__\` y sin empezar por \`is\`, \`has\` o \`active\`. El estado va en un atributo. ${STYLES}.`,
          },
        ],
        'selector-pseudo-class-disallowed-list': [
          ['global'],
          {
            message: `\`:global\` no se usa en un módulo: lo global son solo los tokens y las fuentes. ${STYLES}.`,
          },
        ],
      },
    },
  ],
  // A rule is turned off only by a comment that names it and says why:
  // `/* stylelint-disable-next-line <rule> -- <why> */`.
  reportDescriptionlessDisables: true,
  reportUnscopedDisables: true,
  rules: {
    'color-no-hex': [true, { message }],
    'color-named': ['never', { message }],
    'function-disallowed-list': [
      [/^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)$/i],
      { message },
    ],
    'unit-disallowed-list': [
      LENGTHS,
      {
        ignoreMediaFeatureNames: Object.fromEntries(
          ['px', 'em', 'rem'].map((unit) => [unit, [/width|height/]]),
        ),
        message,
      },
    ],
    // What the rules above do not see.
    'declaration-property-value-disallowed-list': [
      {
        '/.*/': [
          // A primitive token is not a semantic one.
          /var\(\s*--primitive-/,
          // Any percentage but 100%.
          /(?<![\w.+-])(?![+-]?100%)[+-]?\d*\.?\d+%/,
        ],
        '/color|background|border|outline|shadow|fill|stroke|^--/': [
          SYSTEM_COLOURS,
        ],
        '/^font(-size)?$/': [
          words(
            'xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large',
          ),
          words('smaller|larger'),
        ],
        '/^(border|outline|column-rule)/': [words('thin|medium|thick')],
        // A line height is a size, with a unit or without.
        'line-height': [/(?<![\w.-])(?!0(?![.\d]))\d*\.?\d+(?![\w.%])/],
        font: [/\/\s*\d*\.?\d+(?![\w.%])/],
      },
      { message },
    ],
  },
}
