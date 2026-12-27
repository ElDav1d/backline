// Runs the checks of `ui-package.ts` over the repository. It reads what
// `vitest run --coverage` leaves in `coverage/`, so it runs after it, in
// `pnpm check:web`, from the web's folder: the repository is read from there.

import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  acceptingStyling,
  type Coverage,
  entriesOf,
  importsInsidePackage,
  importsOf,
  inFewerThanTwoJourneys,
  notRun,
  repeatedInTwoJourneys,
  readComponents,
  readStories,
  type Render,
  withoutScreen,
} from './ui-package.ts'

const WEB = process.cwd()
const REPOSITORY = join(WEB, '..', '..')
const UI = join(REPOSITORY, 'packages', 'ui')
const FEATURES = join(WEB, 'src', 'features')
const COVERAGE = join(WEB, 'coverage', 'coverage-final.json')
const GUIDE =
  'docs/agents/web/ui-package.md, «Lo que vigila la CI en el paquete de componentes UI»'
const STYLES = 'docs/agents/web/styles.md, «Los estilos»'

const read = (file: string) => readFileSync(file, 'utf8')

function fail(title: string, lines: string[], guide = GUIDE) {
  if (lines.length === 0) return
  console.error(`${title} (${guide}):`)
  for (const line of lines) console.error(`  ${line}`)
  process.exitCode = 1
}

const components = readComponents(UI)

fail(
  'Componentes del paquete que aceptan `className` o `style`',
  acceptingStyling(components).map(
    ({ component, props }) => `${component}: ${props.join(', ')}`,
  ),
  STYLES,
)

// Production code only: what a test or a story imports does not count.
const imports = globSync('*/**/*.{ts,tsx}', { cwd: FEATURES })
  .filter((file) => !/(^|\/)__tests__\/|\.(test|stories)\.tsx?$/.test(file))
  .flatMap((file) =>
    importsOf(file.split('/')[0] ?? '', read(join(FEATURES, file))),
  )
const entries = entriesOf(UI)
const insidePackage = globSync('src/**/*.{ts,tsx}', { cwd: UI })
  .filter((file) => !/(^|\/)__tests__\/|\.(test|stories)\.tsx?$/.test(file))
  .flatMap((file) =>
    importsInsidePackage(join(UI, file), read(join(UI, file)), entries),
  )
fail(
  'Componentes del paquete que no importan dos recorridos',
  inFewerThanTwoJourneys(components, [...imports, ...insidePackage]).map(
    ({ component, journeys }) =>
      `${component}: ${journeys.length > 0 ? journeys.join(', ') : 'ninguno'}`,
  ),
)

// Production code of the `ui/` folders of the journeys, with the journey of
// each: a component with the same name in two of them is repeated.
const REPEATED_GUIDE =
  'docs/agents/testing/web/ui-component-unit-tests.md, «Un componente de `ui/` no se repite en dos recorridos»'
fail(
  'Componentes con el mismo nombre en el `ui/` de dos recorridos',
  repeatedInTwoJourneys(
    globSync('*/ui/*.tsx', { cwd: FEATURES })
      .filter((file) => !/\.(test|stories)\.tsx$/.test(file))
      .map((file) => ({
        journey: file.split('/')[0] ?? '',
        code: read(join(FEATURES, file)),
      })),
  ).map(
    ({ component, journeys }) =>
      `${component}: ${journeys.join(', ')}. Sube a \`packages/ui\`, como dice el ciclo de los componentes UI`,
  ),
  REPEATED_GUIDE,
)

if (existsSync(COVERAGE)) {
  const coverage = JSON.parse(read(COVERAGE)) as Coverage
  fail(
    'Código del paquete que no recorre ninguna prueba de la web',
    notRun(coverage, REPOSITORY),
  )
} else
  fail('Falta la cobertura del paquete', [
    'Se lanza con `vitest run --coverage`, antes que esta comprobación',
  ])

const renders = globSync('coverage/ui-renders/*.json', { cwd: WEB }).flatMap(
  (file) => JSON.parse(read(join(WEB, file))) as Render[],
)
const stories = globSync('src/**/*.stories.tsx', { cwd: UI })
  .sort()
  .flatMap((file) => readStories(file, read(join(UI, file))))
fail(
  'Historias del paquete que ninguna prueba de la web pinta igual',
  withoutScreen(stories, components, renders).map(
    ({ component, name, args }) =>
      `${component}: ${name}, con ${JSON.stringify(args)}`,
  ),
)
