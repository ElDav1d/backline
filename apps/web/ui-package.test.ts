// @vitest-environment node

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import {
  acceptingStyling,
  type Component,
  importsOf,
  importsInsidePackage,
  inFewerThanTwoJourneys,
  notRun,
  repeatedInTwoJourneys,
  readComponents,
  readStories,
  type Render,
  withoutScreen,
} from './ui-package.ts'

const folders: string[] = []

afterEach(() => {
  for (const folder of folders.splice(0))
    rmSync(folder, { recursive: true, force: true })
})

// A UI package with a button, exported on its own entry and from the root.
function packageWithButton(): string {
  const folder = mkdtempSync(join(tmpdir(), 'ui-package-'))
  folders.push(folder)
  writeFileSync(
    join(folder, 'package.json'),
    JSON.stringify({
      name: 'ui',
      exports: {
        '.': './index.ts',
        './button': './Button.tsx',
        './tokens.css': './tokens.css',
      },
    }),
  )
  writeFileSync(
    join(folder, 'Button.tsx'),
    `export function Button(props: {
       label: string
       variant: 'primary' | 'secondary'
       waiting?: boolean
       onPress: () => void
     }) {
       return props.label
     }
     export function useNothing() {}
     export const LABEL = 'Guardar'`,
  )
  writeFileSync(
    join(folder, 'index.ts'),
    "export { Button as Action } from './Button.tsx'",
  )
  return folder
}

const button: Component = {
  name: 'Button',
  imports: [{ specifier: 'ui/button', name: 'Button' }],
  closed: ['variant', 'waiting'],
  props: ['label', 'variant', 'waiting', 'onPress'],
}

it('reads each component the package exports, once, with the props that tell a state by their value', () => {
  const components = readComponents(packageWithButton())

  expect(components).toStrictEqual([
    {
      name: 'Button',
      imports: [
        { specifier: 'ui', name: 'Action' },
        { specifier: 'ui/button', name: 'Button' },
      ],
      closed: ['variant', 'waiting'],
      props: ['label', 'variant', 'waiting', 'onPress'],
    },
  ])
  // Reading the types loads TypeScript's own declarations, which takes
  // seconds while the other test files run.
}, 60_000)

it('rejects a component of the package that accepts className or style', () => {
  const styled: Component = {
    ...button,
    props: ['label', 'className', 'style'],
  }

  const failing = acceptingStyling([button, styled])

  expect(failing).toStrictEqual([
    { component: 'Button', props: ['className', 'style'] },
  ])
})

it('reads what a file of a journey imports, under any name', () => {
  const imports = importsOf(
    'sign-in',
    `import { Button as Action } from 'ui/button'
     import * as ui from 'ui'
     import './sign-in-page.css'`,
  )

  expect(imports).toStrictEqual([
    { journey: 'sign-in', specifier: 'ui/button', name: 'Button' },
    { journey: 'sign-in', specifier: 'ui', name: '*' },
  ])
})

it('rejects a component of the package that only one journey imports', () => {
  const imports = importsOf('sign-in', "import { Button } from 'ui/button'")

  const failing = inFewerThanTwoJourneys([button], imports)

  expect(failing).toStrictEqual([
    { component: 'Button', journeys: ['sign-in'] },
  ])
})

it('accepts a component of the package that two journeys import', () => {
  const imports = [
    ...importsOf('sign-in', "import { Button } from 'ui/button'"),
    ...importsOf('gig-sheet', "import { Button } from 'ui/button'"),
  ]

  const failing = inFewerThanTwoJourneys([button], imports)

  expect(failing).toStrictEqual([])
})

it('counts a component of the package that draws another as a journey', () => {
  const entries = [
    { specifier: 'ui/button', file: '/ui/src/button/Button.tsx' },
    { specifier: 'ui/notice', file: '/ui/src/notice/Notice.tsx' },
  ]
  const imports = [
    ...importsOf('sign-in', "import { Button } from 'ui/button'"),
    ...importsInsidePackage(
      '/ui/src/notice/Notice.tsx',
      "import { Button } from '../button/Button'",
      entries,
    ),
  ]

  const failing = inFewerThanTwoJourneys([button], imports)

  expect(failing).toStrictEqual([])
})

it('accepts a component of the package that only another component of the package draws', () => {
  const entries = [
    { specifier: 'ui/button', file: '/ui/src/button/Button.tsx' },
    { specifier: 'ui/notice', file: '/ui/src/notice/Notice.tsx' },
  ]
  const imports = importsInsidePackage(
    '/ui/src/notice/Notice.tsx',
    "import { Button } from '../button/Button'",
    entries,
  )

  const failing = inFewerThanTwoJourneys([button], imports)

  expect(failing).toStrictEqual([])
})

it('does not count what a component of the package imports from outside it', () => {
  const entries = [
    { specifier: 'ui/button', file: '/ui/src/button/Button.tsx' },
  ]

  const imported = importsInsidePackage(
    '/ui/src/notice/Notice.tsx',
    "import { useId } from 'react'\nimport styles from './Notice.module.css'",
    entries,
  )

  expect(imported).toStrictEqual([])
})

const COMPONENT = (name: string) =>
  `export function ${name}() {\n  return null\n}\n`

it('rejects a component with the same name in the ui of two journeys', () => {
  const repeated = repeatedInTwoJourneys([
    { journey: 'gig-sheet', code: COMPONENT('Datum') },
    { journey: 'wanted-public', code: COMPONENT('Datum') },
    { journey: 'reply', code: COMPONENT('Option') },
  ])

  expect(repeated).toStrictEqual([
    { component: 'Datum', journeys: ['gig-sheet', 'wanted-public'] },
  ])
})

it('lets ButtonLink be in the ui of two journeys', () => {
  const repeated = repeatedInTwoJourneys([
    { journey: 'gig-sheet', code: COMPONENT('ButtonLink') },
    { journey: 'wanted-public', code: COMPONENT('ButtonLink') },
  ])

  expect(repeated).toStrictEqual([])
})

it('does not count what a ui file only holds inside, nor a function without a capital', () => {
  const repeated = repeatedInTwoJourneys([
    {
      journey: 'gig-sheet',
      code: 'function Inside() {\n  return null\n}\nexport function lines() {\n  return null\n}\n',
    },
    {
      journey: 'wanted-public',
      code: 'function Inside() {\n  return null\n}\nexport function lines() {\n  return null\n}\n',
    },
  ])

  expect(repeated).toStrictEqual([])
})

function coverageOf(branches: number[], calls: number) {
  return {
    '/repo/packages/ui/src/button/Button.tsx': {
      path: '/repo/packages/ui/src/button/Button.tsx',
      branchMap: {
        '0': {
          loc: { start: { line: 4 } },
          locations: [{ start: { line: 4 } }, { start: { line: 6 } }],
        },
      },
      b: { '0': branches },
      fnMap: { '0': { name: 'Button', loc: { start: { line: 3 } } } },
      f: { '0': calls },
    },
  }
}

it('rejects a branch of the package that no test of the web runs', () => {
  const coverage = coverageOf([2, 0], 2)

  const lines = notRun(coverage, '/repo')

  expect(lines).toStrictEqual(['packages/ui/src/button/Button.tsx:6, una rama'])
})

it('rejects a component of the package that no test of the web renders', () => {
  const coverage = coverageOf([], 0)

  const lines = notRun(coverage, '/repo')

  expect(lines).toStrictEqual(['packages/ui/src/button/Button.tsx:3, Button'])
})

it('accepts the package when the tests of the web run all its branches', () => {
  const coverage = coverageOf([2, 1], 3)

  const lines = notRun(coverage, '/repo')

  expect(lines).toStrictEqual([])
})

const STORIES = `
const meta = {
  component: Button,
  args: { label: 'Guardar', variant: 'primary', onPress: fn(), hint: null },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const PrimaryRest: Story = {}

export const PrimaryWaiting: Story = { args: { waiting: true } }
`

it('reads each story with the args of its file and its own on top', () => {
  const stories = readStories('src/button/Button.stories.tsx', STORIES)

  expect(stories).toStrictEqual([
    {
      component: 'Button',
      name: 'PrimaryRest',
      args: { label: 'Guardar', variant: 'primary', onPress: true },
    },
    {
      component: 'Button',
      name: 'PrimaryWaiting',
      args: {
        label: 'Guardar',
        variant: 'primary',
        onPress: true,
        waiting: true,
      },
    },
  ])
})

it('rejects a story whose closed props no test of the web renders', () => {
  const stories = readStories('src/button/Button.stories.tsx', STORIES)
  const renders = [
    {
      component: 'Button',
      props: { label: 'Enviar', variant: 'primary', onPress: true },
    },
  ]

  const failing = withoutScreen(stories, [button], renders)

  expect(failing.map(({ name }) => name)).toStrictEqual(['PrimaryWaiting'])
})

it('rejects a story that passes a prop no test of the web passes', () => {
  const stories = readStories('src/button/Button.stories.tsx', STORIES)
  const renders = [
    { component: 'Button', props: { label: 'Enviar', variant: 'primary' } },
  ]

  const failing = withoutScreen(stories, [button], renders)

  expect(failing.map(({ name }) => name)).toStrictEqual([
    'PrimaryRest',
    'PrimaryWaiting',
  ])
})

it('accepts a story that a test of the web renders the same, whatever its texts say', () => {
  const stories = readStories('src/button/Button.stories.tsx', STORIES)
  const renders: Render[] = [
    {
      component: 'Button',
      props: { label: 'Enviar', variant: 'primary', onPress: true },
    },
    {
      component: 'Button',
      props: {
        label: 'Enviando…',
        variant: 'primary',
        onPress: true,
        waiting: true,
      },
    },
  ]

  const failing = withoutScreen(stories, [button], renders)

  expect(failing).toStrictEqual([])
})

const TWO_COMPONENTS = `
const meta = {
  component: PageBarTop,
  args: { title: 'Añadir un concierto' },
} satisfies Meta<typeof PageBarTop>

export default meta

type Story = StoryObj<typeof meta>

export const TopBack: Story = { args: { back: { href: '#' } } }

export const BottomOneAction: Story = {
  render: () => (
    <PageBarBottom>
      <Button variant="primary">Añadir un concierto</Button>
    </PageBarBottom>
  ),
}
`

it('takes the component of a story from its render, else from the metadata of its file', () => {
  const stories = readStories(
    'src/page-bar/PageBar.stories.tsx',
    TWO_COMPONENTS,
  )

  expect(stories).toStrictEqual([
    {
      component: 'PageBarTop',
      name: 'TopBack',
      args: { title: 'Añadir un concierto', back: true },
    },
    {
      component: 'PageBarBottom',
      name: 'BottomOneAction',
      args: { children: true },
    },
  ])
})

it('accepts a story of each component that a test of the web renders the same, and rejects the one it does not', () => {
  const stories = readStories(
    'src/page-bar/PageBar.stories.tsx',
    TWO_COMPONENTS,
  )
  const renders: Render[] = [
    { component: 'PageBarTop', props: { title: 'Otra', back: true } },
    { component: 'PageBarBottom', props: { children: true } },
  ]

  expect(withoutScreen(stories, [], renders)).toStrictEqual([])
  expect(
    withoutScreen(stories, [], renders.slice(0, 1)).map(({ name }) => name),
  ).toStrictEqual(['BottomOneAction'])
  expect(
    withoutScreen(stories, [], renders.slice(1)).map(({ name }) => name),
  ).toStrictEqual(['TopBack'])
})

it('lets a story drop an arg of its file by setting it to undefined', () => {
  const stories = readStories(
    'src/button/Button.stories.tsx',
    `export default { component: Button, args: { label: 'Guardar', hint: 'Ayuda' } }
     export const Plain = { args: { hint: undefined } }`,
  )

  expect(stories[0]?.args).toStrictEqual({ label: 'Guardar' })
})

it('compares a story that spreads its args over its root element with the args of its file and its own', () => {
  const stories = readStories(
    'src/notice/Notice.stories.tsx',
    `export default { component: Notice, args: { kind: 'info' } }
     export const Error = {
       args: { kind: 'error' },
       render: (args) => <Notice {...args} />,
     }`,
  )

  expect(stories[0]?.args).toStrictEqual({ kind: 'error' })
})
