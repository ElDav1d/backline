// @vitest-environment node

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import {
  type Component,
  importsOf,
  inFewerThanTwoJourneys,
  notRun,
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
    },
  ])
  // Reading the types loads TypeScript's own declarations, which takes
  // seconds while the other test files run.
}, 60_000)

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
