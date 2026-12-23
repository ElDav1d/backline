import comments from '@eslint-community/eslint-plugin-eslint-comments'
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import { backline } from './eslint.rules.ts'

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
  'Solo el papel de datos llama a la API. docs/agents/web.md, «Los cuatro papeles de un recorrido».'

export default defineConfig(
  // The service worker that `serwist build` writes after `next build`. It is
  // bundled code, and its source is src/shared/offline/service-worker.ts.
  globalIgnores(['public/sw.js']),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['eslint.config.js'] },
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
    // Every text of the interface lives in src/shared/texts/, one file per
    // language. A text written inside a component would be left out of the
    // translation.
    files: ['app/**/*.tsx', 'src/**/*.tsx'],
    ignores: ['**/*.test.tsx', '**/*.stories.tsx', 'src/testing/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXText[value=/\\S/]',
          message: 'Write the text in src/shared/texts/, not in the component.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(alt|title|placeholder|aria-label|aria-description)$/] > Literal',
          message: 'Write the text in src/shared/texts/, not in the component.',
        },
      ],
    },
  },
  {
    // The layers of a journey, and a web that only presents.
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    plugins: { backline },
    rules: {
      'backline/layers': 'error',
      'backline/presentation-only': 'error',
      'backline/no-class-libraries': 'error',
      'backline/class-name-is-styles': 'error',
      'backline/no-nested-ternary': 'error',
      'backline/readable-ternaries': 'error',
      'backline/readable-nullish': 'error',
      'backline/jsx-and-needs-boolean': 'error',
    },
  },
  {
    // The tests written before the rule of the `??`. No other file is let
    // through, and none is added: a new test follows the rule.
    files: ['src/headers.test.ts'],
    rules: { 'backline/readable-nullish': 'off' },
  },
  {
    // The folders of the journeys: a screen has its own, and the root of a
    // journey holds only folders and its entries. A screen declares its
    // component and nothing else.
    files: ['src/features/**/*.{ts,tsx}'],
    plugins: { backline },
    rules: {
      'backline/journey-root-only-folders': 'error',
      'backline/screen-declares-only-its-component': 'error',
      'backline/screen-property-does-not-decide': 'error',
    },
  },
  {
    // A function inside a component does not return JSX: what draws a part of
    // a view is a component with a name, in its file.
    files: ['app/**/*.tsx', 'src/**/*.tsx'],
    ignores: [
      '**/*.test.tsx',
      '**/*.stories.tsx',
      '**/__tests__/**',
      'src/testing/**',
    ],
    plugins: { backline },
    rules: { 'backline/no-jsx-function-in-component': 'error' },
  },
  {
    // Every name in the code is the glossary's. The types generated from the
    // contract carry the names of OpenAPI, not ours.
    files: ['*.{ts,tsx,js,mjs,cjs}', 'app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/shared/api/schema.ts'],
    plugins: { backline },
    rules: { 'backline/vocabulary': 'error' },
  },
  {
    // Only the data role talks to the API. A component that calls the network
    // on its own skips the data cache and what the device saved.
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/features/*/data/**', 'src/shared/api/**'],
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
    files: [
      '**/*.test.{ts,tsx}',
      '**/__tests__/**/*.{ts,tsx}',
      'src/testing/**/*.{ts,tsx}',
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
    // The page tests: the rules of docs/agents/testing/web/ that a program
    // can see. They live next to their page. The folder of a journey, where
    // they lived before, stays watched: a test left there keeps the rules too.
    files: [
      'app/**/__tests__/**/*.{ts,tsx}',
      'src/features/*/__tests__/**/*.{ts,tsx}',
    ],
    plugins: { backline },
    rules: {
      'backline/flat-tests': 'error',
      'backline/text-does-not-locate': 'error',
      'backline/perceived-state': 'error',
      'backline/waits': 'error',
      'backline/network-with-msw': 'error',
      'backline/framework-mocks-only': 'error',
      'backline/written-values': 'error',
      'backline/no-debug': 'error',
      'backline/named-elements': 'error',
      'backline/interaction-in-helpers': 'error',
      'backline/named-network-variants': 'error',
      'backline/helpers-do-not-chain': 'error',
      'backline/tests-stand-alone': 'error',
    },
  },
  {
    // A test of a page paints only the page of its folder.
    files: ['app/**/__tests__/**/*.{ts,tsx}'],
    plugins: { backline },
    rules: { 'backline/page-renders-only-its-page': 'error' },
  },
  {
    // The model has no unit tests: the test of the page decides, from outside
    // in. A test file in a `model/` folder is wrong whatever it holds.
    files: [
      '{app,src}/**/model/**/*.{test,spec}.{ts,tsx}',
      '{app,src}/**/model/**/__tests__/**',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program',
          message:
            'El modelo no tiene pruebas unitarias: la prueba va en la página que enseña el caso. docs/agents/testing/web/model-unit-tests.md.',
        },
      ],
    },
  },
  {
    // The rules of the web only look at TypeScript, and Next.js would compile
    // a JavaScript file too. The file is wrong whatever it holds.
    files: ['{app,src}/**/*.{js,jsx,mjs,cjs}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program',
          message:
            'La web se escribe en TypeScript: este fichero va en `.ts` o `.tsx`, que es lo que miran las reglas del lint.',
        },
      ],
    },
  },
  {
    // Last, so that it wins: the file is wrong whatever it holds.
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
