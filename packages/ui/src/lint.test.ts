import { ESLint } from 'eslint'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import tseslint from 'typescript-eslint'
import { expect, it } from 'vitest'

// The package's own lint configuration, without the rules that need the
// types: the files below exist only in these tests.
const eslint = new ESLint({
  cwd: join(import.meta.dirname, '..'),
  overrideConfig: tseslint.configs.disableTypeChecked,
})

function messagesIn([linted]: ESLint.LintResult[]) {
  if (linted === undefined) return []
  return linted.messages
}

async function rulesBroken(path: string, code: string): Promise<string[]> {
  const linted = await eslint.lintText(code, { filePath: path })
  return messagesIn(linted).map(({ ruleId }) => ruleId ?? 'parsing')
}

it('rejects a component that calls the network on its own', async () => {
  const broken = await rulesBroken(
    'src/button/Button.tsx',
    "export function Button() {\n  void fetch('/api/health')\n  return null\n}\n",
  )

  expect(broken).toEqual(['no-restricted-globals'])
})

it('rejects a component that calls the network through window or globalThis', async () => {
  const broken = await rulesBroken(
    'src/button/Button.tsx',
    "export function Button() {\n  void globalThis.fetch('/api/health')\n  void window.fetch('/api/health')\n  return null\n}\n",
  )

  expect(broken).toEqual([
    'no-restricted-properties',
    'no-restricted-properties',
  ])
})

it('rejects a function that returns JSX declared inside a component', async () => {
  const broken = await rulesBroken(
    'src/notice/Notice.tsx',
    'export function Notice() {\n  const block = () => <p>a</p>\n  return block()\n}\n',
  )

  expect(broken).toContain('backline/no-jsx-function-in-component')
})

it('lets a callback that returns JSX and a component of its own through', async () => {
  const broken = await rulesBroken(
    'src/notice/Notice.tsx',
    'export function Notice({ items }: { items: string[] }) {\n  return items.map((item) => <p key={item}>{item}</p>)\n}\n',
  )

  expect(broken).not.toContain('backline/no-jsx-function-in-component')
})

it('rejects a comment that turns a rule off without saying why, and lets one that says why through', async () => {
  const code = (comment: string) =>
    `export function Button() {\n  ${comment}\n  void fetch('/api/health')\n  return null\n}\n`

  const withoutWhy = await rulesBroken(
    'src/button/Button.tsx',
    code('// eslint-disable-next-line no-restricted-globals'),
  )
  const withoutRule = await rulesBroken(
    'src/button/Button.tsx',
    code('// eslint-disable-next-line -- the probe of the health check'),
  )
  const withWhy = await rulesBroken(
    'src/button/Button.tsx',
    code(
      '// eslint-disable-next-line no-restricted-globals -- the probe of the health check',
    ),
  )

  expect(withoutWhy).toEqual([
    '@eslint-community/eslint-comments/require-description',
  ])
  expect(withoutRule).toEqual([
    '@eslint-community/eslint-comments/no-unlimited-disable',
    '@eslint-community/eslint-comments/no-restricted-disable',
  ])
  expect(withWhy).toEqual([])
})

it('rejects a utils file and a helpers folder', async () => {
  const code = 'export const half = (value: number) => value / 2\n'

  const inUtils = await rulesBroken('src/button/utils.ts', code)
  const inHelpers = await rulesBroken('src/helpers/size.ts', code)

  expect(inUtils).toEqual(['no-restricted-syntax'])
  expect(inHelpers).toEqual(['no-restricted-syntax'])
})

it('rejects a util or helper folder and a util file, whatever their case, and lets a helpers file through', async () => {
  const code = 'export const half = (value: number) => value / 2\n'

  const broken = await Promise.all(
    [
      'src/util/size.ts',
      'src/helper/size.ts',
      'src/Utils/size.ts',
      'src/button/util.ts',
      'src/button/helpers.ts',
    ].map((path) => rulesBroken(path, code)),
  )

  expect(broken).toEqual([
    ['no-restricted-syntax'],
    ['no-restricted-syntax'],
    ['no-restricted-syntax'],
    ['no-restricted-syntax'],
    [],
  ])
})

it('rejects a test that locates by a selector or by a test id', async () => {
  const broken = await rulesBroken(
    'src/button/__tests__/Button.test.tsx',
    "import { render, screen } from '@testing-library/react'\nconst { container } = render(null)\nexport const found = [container.querySelector('button'), screen.getByTestId('button')]\n",
  )

  expect(broken).toEqual([
    'no-restricted-properties',
    'no-restricted-properties',
  ])
})

it('rejects a story whose play function locates by a test id', async () => {
  const broken = await rulesBroken(
    'src/button/Button.stories.tsx',
    'export const Rest = {\n  play: ({ canvas }: { canvas: { getByTestId: (id: string) => unknown } }) => canvas.getByTestId("button"),\n}\n',
  )

  expect(broken).toEqual(['no-restricted-properties'])
})

it('rejects a synonym that the glossary forbids', async () => {
  const broken = await rulesBroken(
    'src/button/Button.tsx',
    'export const items: string[] = []\n',
  )

  expect(broken).toEqual(['backline/vocabulary'])
})

it('lets the event of the interface through in a story and in the helpers of a test', async () => {
  const inStory = await rulesBroken(
    'src/button/Button.stories.tsx',
    'export const Pressed = {\n  play: async ({ userEvent }: { userEvent: { tab: () => Promise<void> } }) => {\n    await userEvent.tab()\n  },\n}\n',
  )
  const inHelpers = await rulesBroken(
    'src/button/__tests__/helpers.ts',
    "import userEvent from '@testing-library/user-event'\nexport const user = userEvent.setup()\n",
  )

  expect(inStory).toEqual([])
  expect(inHelpers).toEqual([])
})

async function messagesOf(path: string, code: string): Promise<string[]> {
  const linted = await eslint.lintText(code, { filePath: path })
  return messagesIn(linted).map(({ message }) => message)
}

const HELPERS = 'src/button/__tests__/helpers.ts'
const UNIT_TEST = 'src/button/__tests__/Button.test.tsx'

it('rejects a query passed directly to expect() or to an action in a unit test, naming the page of the guide', async () => {
  const inTest = `import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nimport { Button } from '../Button.tsx'\n\nit('shows its label', () => {\n  render(<Button label="Guardar" />)\n  expect(screen.getByRole('button', { name: /guardar/i })).toBeEnabled()\n})\n`
  const inHelpers = `import { screen } from '@testing-library/react'\nimport userEvent from '@testing-library/user-event'\n\nexport const clickSave = async () => {\n  const user = userEvent.setup()\n  await user.click(screen.getByRole('button', { name: /guardar/i }))\n}\n`

  const broken = [
    ...(await rulesBroken(UNIT_TEST, inTest)),
    ...(await rulesBroken(HELPERS, inHelpers)),
  ]
  const messages = [
    ...(await messagesOf(UNIT_TEST, inTest)),
    ...(await messagesOf(HELPERS, inHelpers)),
  ]

  expect(broken).toEqual(['backline/named-elements', 'backline/named-elements'])
  for (const message of messages)
    expect(message).toContain('docs/agents/testing/web/style-rules/queries.md')
})

it('rejects userEvent in a unit test file and a userEvent.click() without userEvent.setup(), naming the page of the guide', async () => {
  const inTest = `import { render, screen } from '@testing-library/react'\nimport userEvent from '@testing-library/user-event'\nimport { it } from 'vitest'\nimport { Button } from '../Button.tsx'\n\nit('tells its owner when the person clicks it', async () => {\n  render(<Button label="Guardar" />)\n  const user = userEvent.setup()\n  const saveButton = screen.getByRole('button', { name: /guardar/i })\n  await user.click(saveButton)\n})\n`
  const inHelpers = `import { screen } from '@testing-library/react'\nimport userEvent from '@testing-library/user-event'\n\nexport const clickSave = async () => {\n  const saveButton = screen.getByRole('button', { name: /guardar/i })\n  await userEvent.click(saveButton)\n}\n`

  const broken = [
    ...(await rulesBroken(UNIT_TEST, inTest)),
    ...(await rulesBroken(HELPERS, inHelpers)),
  ]
  const messages = [
    ...(await messagesOf(UNIT_TEST, inTest)),
    ...(await messagesOf(HELPERS, inHelpers)),
  ]

  expect(broken).toEqual([
    'backline/interaction-in-helpers',
    'backline/interaction-in-helpers',
  ])
  for (const message of messages)
    expect(message).toContain(
      'docs/agents/testing/web/patterns/interaction-helpers.md',
    )
})

it('lets through a unit test whose elements are in named constants and whose actions are in helpers', async () => {
  const inTest = `import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nimport { Button } from '../Button.tsx'\nimport { clickSave } from './helpers.ts'\n\nit('shows its label', async () => {\n  render(<Button label="Guardar" />)\n  await clickSave()\n  const saveButton = screen.getByRole('button', { name: /guardar/i })\n  expect(saveButton).toBeEnabled()\n})\n`
  const inHelpers = `import { screen } from '@testing-library/react'\nimport userEvent from '@testing-library/user-event'\n\nexport const clickSave = async () => {\n  const user = userEvent.setup()\n  const saveButton = screen.getByRole('button', { name: /guardar/i })\n  await user.click(saveButton)\n}\n`

  const broken = [
    ...(await rulesBroken(UNIT_TEST, inTest)),
    ...(await rulesBroken(HELPERS, inHelpers)),
  ]

  expect(broken).toEqual([])
})

it('lints with the package configuration in the check, even in a folder that brings its own', () => {
  const root = join(import.meta.dirname, '..')
  const folder = join(root, 'src/lint-probe')
  const file = join(folder, 'probe.ts')
  const { scripts } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8'),
  ) as { scripts: { check: string } }
  const command = scripts.check
    .split('&&')
    .map((step) => step.trim().split(/\s+/))
    .find(([tool]) => tool === 'eslint')
  mkdirSync(folder, { recursive: true })
  try {
    writeFileSync(
      join(folder, 'eslint.config.mjs'),
      "export default [{ files: ['**/*.ts'] }]\n",
    )
    writeFileSync(file, "export const probe = () => fetch('/api/health')\n")

    const linted = spawnSync(
      join(root, 'node_modules/.bin/eslint'),
      [...(command ?? []).slice(1).filter((arg) => arg !== '.'), file],
      { cwd: root, encoding: 'utf8' },
    )

    expect(linted.stdout).toContain('no-restricted-globals')
    expect(linted.status).toBe(1)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)

const TERNARY = 'backline/readable-ternaries'
const NESTED = 'backline/no-nested-ternary'
const COMPONENT = 'src/button/Button.tsx'
const WITH_PROPS = 'const a = 1\nconst b = 2\nconst c = 3\n'

async function ternariesBroken(code: string): Promise<number> {
  const broken = await rulesBroken(COMPONENT, WITH_PROPS + code)
  return broken.filter((rule) => rule === TERNARY || rule === NESTED).length
}

it('rejects a ternary inside another, with an undefined or null branch, mixed with ??, || or &&, or inside an attribute', async () => {
  const wrong = [
    'const x = a ? (b ? 1 : 2) : 3\n',
    'const x = a ? 1 : undefined\n',
    'const x = a ? null : 1\n',
    'const x = (a ?? b) ? 1 : 2\n',
    'const x = a ? 1 : (b || c)\n',
    'const x = a && b ? 1 : 2\n',
    'const x = a && (b ? 1 : 2)\n',
    'const x = (a ?? 0) > 0 ? 1 : 2\n',
    'const x = a ? String(b ?? c) : 2\n',
    'export const A = () => <input value={a ? b : c} />\n',
  ]

  for (const code of wrong) {
    const count = await ternariesBroken(code)

    expect(count, code).toBeGreaterThan(0)
  }
})

it('says where the rule of the ternaries is written', async () => {
  const linted = await eslint.lintText(
    `${WITH_PROPS}const x = a ? 1 : undefined\n`,
    { filePath: COMPONENT },
  )
  const messages = messagesIn(linted)
    .filter(({ ruleId }) => ruleId === TERNARY || ruleId === NESTED)
    .map(({ message }) => message)

  expect(messages).toHaveLength(1)
  expect(messages[0]).toContain(
    'docs/agents/web/conditionals.md, «Los ternarios»',
  )
})

it('leaves a simple ternary alone, between two short things', async () => {
  const count = await ternariesBroken(
    "export const x = a === b ? 'yes' : 'no'\nexport const A = () => <p>{a ? b : c}</p>\n",
  )

  expect(count).toBe(0)
})

it('does not let a comment turn off the rule of the nested ternaries', async () => {
  const all = await rulesBroken(
    COMPONENT,
    `${WITH_PROPS}// eslint-disable-next-line backline/no-nested-ternary -- a reason\nexport const x = a ? (b ? 1 : 2) : 3\n`,
  )

  const broken = all.filter((rule) => /ternar|eslint-comments/.test(rule))

  expect(broken).toEqual([
    '@eslint-community/eslint-comments/no-restricted-disable',
  ])
})

const NULLISH = 'backline/readable-nullish'

it('rejects a ?. next to a ?? and two ?? chained, and leaves a ?? on its own alone', async () => {
  const nextToChain = await rulesBroken(
    COMPONENT,
    `${WITH_PROPS}export const x = String(a)?.at(0) ?? ''\n`,
  )
  const chained = await rulesBroken(
    COMPONENT,
    `${WITH_PROPS}export const x = a ?? b ?? c\n`,
  )
  const alone = await rulesBroken(
    COMPONENT,
    `${WITH_PROPS}export const x = a ?? b\n`,
  )

  expect(nextToChain).toContain(NULLISH)
  expect(chained).toContain(NULLISH)
  expect(alone).not.toContain(NULLISH)
})

it('does not let a comment turn off the rule of the ??', async () => {
  const code = `${WITH_PROPS}export const x = a ?? b ?? c\n`
  const disabled = await rulesBroken(
    COMPONENT,
    code.replace(
      'export',
      `// eslint-disable-next-line ${NULLISH} -- a reason\nexport`,
    ),
  )
  const configured = await rulesBroken(
    COMPONENT,
    `/* eslint ${NULLISH}: "off" -- a reason */\n${code}`,
  )

  expect(disabled).toContain(
    '@eslint-community/eslint-comments/no-restricted-disable',
  )
  expect(configured).toContain('@eslint-community/eslint-comments/no-use')
})

// The rule of the `&&` needs the types: it is checked with the package's own
// configuration, in a file that exists only while the test runs.
it('rejects an && that paints with a left side that is not a boolean, and lets a boolean through', async () => {
  const folder = join(import.meta.dirname, 'lint-probe')
  const file = join(folder, 'Probe.tsx')
  const typed = new ESLint({ cwd: join(import.meta.dirname, '..') })
  const header =
    'export function Probe({ list, name }: { list: string[]; name: string }) {\n  const hasList = list.length > 0\n'
  const paint = async (body: string): Promise<string[]> => {
    writeFileSync(file, `${header}  ${body}\n}\n`)
    const linted = await typed.lintFiles([file])
    return messagesIn(linted)
      .map(({ ruleId }) => ruleId ?? 'parsing')
      .filter((rule) => rule === 'backline/jsx-and-needs-boolean')
  }
  mkdirSync(folder, { recursive: true })
  try {
    for (const body of [
      'return <p>{list.length && <b />}</p>',
      'return <p>{name && <b />}</p>',
      'return <ul>{list.map((one) => one.length && <li />)}</ul>',
      'return list.length && <p />',
    ])
      expect(await paint(body), body).toEqual([
        'backline/jsx-and-needs-boolean',
      ])

    for (const body of [
      'return <p>{hasList && <b />}</p>',
      'return <p>{list.length > 0 && <b />}</p>',
      'return hasList && <p />',
    ])
      expect(await paint(body), body).toEqual([])
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)
