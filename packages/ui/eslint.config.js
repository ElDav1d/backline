import comments from '@eslint-community/eslint-plugin-eslint-comments'
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'
// eslint-disable-next-line no-restricted-imports -- the package names things with the glossary's rule, which lives in the web
import { backline } from '../../apps/web/eslint.rules.ts'

// What a test may not locate an element by: a selector or a test id. It
// locates by role and accessible name.
const SELECTORS = [
  'querySelector',
  'querySelectorAll',
  'getElementById',
  'getElementsByClassName',
  'getElementsByTagName',
  'getElementsByName',
  'closest',
  'getByTestId',
  'getAllByTestId',
  'queryByTestId',
  'queryAllByTestId',
  'findByTestId',
  'findAllByTestId',
]

// What calls the network, as a global or through `window` and `globalThis`.
const NETWORK = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']
const CALLS_THE_NETWORK =
  'Un componente UI no llama a la red: lo recibe todo por propiedades. docs/agents/web.md, «Las reglas».'

export default defineConfig(
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['*.config.js'] },
      },
    },
  },
  {
    // A rule is turned off only by a comment that names it and says why:
    // `// eslint-disable-next-line <rule> -- <why>`.
    plugins: { '@eslint-community/eslint-comments': comments },
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error',
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      // These rules have no way out, not even with a comment.
      '@eslint-community/eslint-comments/no-restricted-disable': [
        'error',
        'backline/no-nested-ternary',
        'backline/readable-nullish',
        'backline/screen-property-does-not-decide',
      ],
      // Nor with one that configures the rule, as `/* eslint <rule>: off */`.
      '@eslint-community/eslint-comments/no-use': [
        'error',
        {
          allow: [
            'eslint-disable',
            'eslint-disable-line',
            'eslint-disable-next-line',
            'eslint-enable',
            'eslint-env',
            'exported',
            'global',
            'globals',
          ],
        },
      ],
    },
  },
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['next', 'next/*', 'web', 'web/*', '**/apps/web/**'],
              message:
                'El paquete de componentes UI no importa de la web ni de Next.js.',
            },
          ],
        },
      ],
    },
  },
  {
    // Every name in the code is the glossary's.
    plugins: { backline },
    rules: { 'backline/vocabulary': 'error' },
  },
  {
    // The styles are CSS Modules: a class is only an access to the module.
    files: ['src/**/*.tsx'],
    plugins: { backline },
    rules: {
      'backline/no-class-libraries': 'error',
      'backline/class-name-is-styles': 'error',
    },
  },
  {
    // What the JSX paints is decided in plain sight: no hard ternary, and an
    // `&&` that paints has a boolean on its left.
    files: ['src/**/*.{ts,tsx}'],
    plugins: { backline },
    rules: {
      'backline/no-nested-ternary': 'error',
      'backline/readable-ternaries': 'error',
      'backline/readable-nullish': 'error',
      'backline/jsx-and-needs-boolean': 'error',
    },
  },
  {
    // The tests written before the rule of the `??`. No other file is let
    // through, and none is added: a new test follows the rule.
    files: [
      'src/lint.test.ts',
      'src/storybook/token-color.test.ts',
      'src/stylelint.test.ts',
    ],
    rules: { 'backline/readable-nullish': 'off' },
  },
  {
    // A function inside a component does not return JSX: what draws a part of
    // a component is another component, with a name.
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx', '**/*.stories.tsx', '**/__tests__/**'],
    plugins: { backline },
    rules: { 'backline/no-jsx-function-in-component': 'error' },
  },
  {
    // A UI component knows nothing of the data: it never calls the network.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...NETWORK.map((name) => ({ name, message: CALLS_THE_NETWORK })),
      ],
      'no-restricted-properties': [
        'error',
        ...['window', 'globalThis'].flatMap((object) =>
          NETWORK.map((property) => ({
            object,
            property,
            message: CALLS_THE_NETWORK,
          })),
        ),
      ],
    },
  },
  {
    // The unit tests and the stories, whose play functions are tests too.
    files: [
      '**/*.test.{ts,tsx}',
      '**/__tests__/**/*.{ts,tsx}',
      '**/*.stories.tsx',
    ],
    rules: {
      'no-restricted-properties': [
        'error',
        ...SELECTORS.map((property) => ({
          property,
          message:
            'Una prueba localiza por rol y nombre accesible, nunca por selector ni por identificador de prueba. docs/agents/testing/web/style-rules/queries.md.',
        })),
      ],
    },
  },
  {
    // The unit tests of a UI component: every element in a named constant,
    // and every action in a helper. docs/agents/testing/web/ui-component-unit-tests.md.
    files: ['src/**/__tests__/**/*.{ts,tsx}'],
    plugins: { backline },
    rules: {
      'backline/named-elements': 'error',
      'backline/interaction-in-helpers': 'error',
    },
  },
  {
    // The file is wrong whatever it holds.
    // A `helpers` file is let through on purpose.
    files: ['**/{u,U}til{,s}.*', '**/{u,U}til{,s}/**', '**/{h,H}elper{,s}/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program',
          message:
            'No hay ficheros `utils` ni carpetas `helpers`: cada fichero se llama por su tema. docs/agents/web.md, «Dónde va cada cosa».',
        },
      ],
    },
  },
)
