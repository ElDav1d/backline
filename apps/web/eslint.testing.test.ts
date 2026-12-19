// @vitest-environment node

import { ESLint } from 'eslint'
import tseslint from 'typescript-eslint'
import { expect, it } from 'vitest'

// The web's own lint configuration, without the rules that need the types:
// the files below exist only in these tests.
const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfig: tseslint.configs.disableTypeChecked,
})

interface Broken {
  rule: string
  message: string
}

async function brokenBy(path: string, code: string): Promise<Broken[]> {
  const [linted] = await eslint.lintText(code, { filePath: path })
  return (linted?.messages ?? []).map(({ ruleId, message }) => ({
    rule: ruleId ?? 'parsing',
    message,
  }))
}

const TEST = 'src/features/board/__tests__/Board.test.tsx'
const HELPERS = 'src/features/board/__tests__/helpers.ts'
const SETUP = 'src/features/board/__tests__/setupTests.ts'
const GUIDE = 'docs/agents/testing/web'

const IMPORTS = [
  "import { server } from './setupTests'",
  "import { http, HttpResponse } from 'msw'",
  "import { expect, it, vi } from 'vitest'",
  "import { render, screen, waitFor, within } from '@/testing/render'",
  "import { BoardScreen } from '../BoardScreen'",
  "import { clickPublish } from './helpers'",
  "import { boardEmptyMock } from './mocks'",
  'export { server, http, HttpResponse, expect, it, vi, render, screen, waitFor, within, BoardScreen, clickPublish, boardEmptyMock }',
].join('\n')

const HELPER_IMPORTS = [
  "import userEvent from '@testing-library/user-event'",
  "import { screen } from '@/testing/render'",
].join('\n')

// A screen test that keeps every rule, and the code of the test.
const screenTest = (body: string) =>
  `${IMPORTS}\n\nit('shows the wanted posts of the city when the board opens', async () => {\n  render(<BoardScreen />)\n${body}\n})\n`

// A helper that keeps every rule, and the code of the helper.
const helper = (body: string) =>
  `${HELPER_IMPORTS}\n\nexport const clickPublish = async () => {\n  const user = userEvent.setup()\n${body}\n}\n`

const CLICK_PUBLISH = helper(
  "  const publishButton = screen.getByRole('button', { name: /publicar/i })\n  await user.click(publishButton)",
)

interface Guard {
  // What the guard rejects, in the words of the guide.
  rejects: string
  path: string
  rejected: string
  // The rule of each problem, in the order of the file.
  rules: string[]
  page: string
  passes: string
}

const GUARDS: Guard[] = [
  {
    rejects: 'a describe()',
    path: TEST,
    rejected: `${IMPORTS}\ndescribe('filtering', () => {\n  it('shows the posts', () => {\n    render(<BoardScreen />)\n  })\n})\ndescribe.each([1])('paging %i', () => {\n  it('shows the posts', () => {\n    render(<BoardScreen />)\n  })\n})\n`,
    rules: ['backline/flat-tests', 'backline/flat-tests'],
    page: `${GUIDE}/style-rules/structure.md`,
    passes: screenTest(''),
  },
  {
    rejects:
      'a findByText as a loose wait, and a text query passed to within()',
    path: TEST,
    rejected: screenTest(
      "  await screen.findByText('Se busca en Bilbao')\n  const board = screen.getByText('Se busca en Bilbao')\n  const bassHead = within(board).getByText('Cabezal de bajo')\n  expect(bassHead).toBeInTheDocument()",
    ),
    rules: ['backline/text-does-not-locate', 'backline/text-does-not-locate'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: screenTest(
      "  const board = await screen.findByRole('list', { name: /se busca en bilbao/i })\n  const bassHead = within(board).getByText('Cabezal de bajo')\n  expect(bassHead).toBeInTheDocument()",
    ),
  },
  {
    rejects: 'a text query used to interact',
    path: HELPERS,
    rejected: helper(
      "  const publishButton = screen.getByText('Publicar')\n  await user.click(publishButton)",
    ),
    rules: ['backline/text-does-not-locate'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: CLICK_PUBLISH,
  },
  {
    rejects: 'a text query followed by closest()',
    path: TEST,
    rejected: screenTest(
      "  const board = screen.getByText('Se busca en Bilbao').closest('section')\n  expect(board).toBeInTheDocument()",
    ),
    rules: ['no-restricted-properties'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: screenTest(
      "  const board = screen.getByRole('list', { name: /se busca en bilbao/i })\n  expect(board).toBeInTheDocument()",
    ),
  },
  {
    rejects: 'toHaveClass, toHaveStyle, toMatchSnapshot and a data-state',
    path: TEST,
    rejected: screenTest(
      "  const tab = screen.getByRole('tab', { name: /bilbao/i })\n  expect(tab).toHaveClass('active')\n  expect(tab).toHaveStyle('color: red')\n  expect(tab).toHaveAttribute('data-state', 'active')\n  expect(tab).toMatchSnapshot()",
    ),
    rules: [
      'backline/perceived-state',
      'backline/perceived-state',
      'backline/perceived-state',
      'backline/perceived-state',
    ],
    page: `${GUIDE}/style-rules/assertion-syntax.md`,
    passes: screenTest(
      "  const tab = screen.getByRole('tab', { name: /bilbao/i })\n  expect(tab).toHaveAttribute('aria-selected', 'true')",
    ),
  },
  {
    rejects:
      'a setTimeout, and a waitFor without await, without expect, nested or with an action inside',
    path: TEST,
    rejected: screenTest(
      [
        '  await new Promise((resolve) => setTimeout(resolve, 500))',
        '  void waitFor(() => {',
        "    const status = screen.getByRole('status')",
        '    expect(status).toBeInTheDocument()',
        '  })',
        '  await waitFor(() => {',
        "    screen.getByRole('status')",
        '  })',
        '  await waitFor(async () => {',
        '    await waitFor(() => {',
        "      const status = screen.getByRole('status')",
        '      expect(status).toBeInTheDocument()',
        '    })',
        '  })',
        '  await waitFor(async () => {',
        '    await clickPublish()',
        "    const status = screen.getByRole('status')",
        '    expect(status).toBeInTheDocument()',
        '  })',
      ].join('\n'),
    ),
    rules: [
      'backline/waits',
      'backline/waits',
      'backline/waits',
      'backline/waits',
      'backline/waits',
    ],
    page: `${GUIDE}/style-rules/async-waitfor.md`,
    passes: screenTest(
      [
        '  await clickPublish()',
        '  await waitFor(() => {',
        "    const status = screen.getByRole('status')",
        '    expect(status).toBeInTheDocument()',
        '  })',
      ].join('\n'),
    ),
  },
  {
    rejects: 'a spy on fetch',
    path: TEST,
    rejected: screenTest(
      "  vi.spyOn(globalThis, 'fetch')\n  vi.stubGlobal('fetch', vi.fn())",
    ),
    rules: ['backline/network-with-msw', 'backline/network-with-msw'],
    page: `${GUIDE}/style-rules/mock-restore.md`,
    passes: screenTest("  vi.spyOn(console, 'error')"),
  },
  {
    rejects: 'a vi.mock() of a module that is not on the list of the framework',
    path: SETUP,
    rejected:
      "import { vi } from 'vitest'\nvi.mock('../data/board')\nvi.mock(import('@/shared/api/api-base'))\n",
    rules: ['backline/framework-mocks-only', 'backline/framework-mocks-only'],
    page: `${GUIDE}/style-rules/mock-restore.md`,
    passes:
      "import { vi } from 'vitest'\nexport const navigation = vi.hoisted(() => ({ push: vi.fn() }))\nvi.mock('next/navigation', () => ({\n  useRouter: () => ({ push: navigation.push }),\n}))\n",
  },
  {
    rejects: 'an import of the texts file',
    path: TEST,
    rejected:
      "import { texts } from '@/shared/texts/es'\nimport { texts as spanish } from '../../../shared/texts/es'\nexport { texts, spanish }\n",
    rules: ['backline/written-values', 'backline/written-values'],
    page: `${GUIDE}/style-rules/hardcoded-values.md`,
    passes:
      "import { boardEmptyMock } from './mocks'\nexport { boardEmptyMock }\n",
  },
  {
    rejects: 'a screen.debug()',
    path: TEST,
    rejected: screenTest('  screen.debug()'),
    rules: ['backline/no-debug'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: screenTest(''),
  },
  {
    rejects: 'a query passed directly to expect(), to within() or to an action',
    path: TEST,
    rejected: screenTest(
      [
        "  expect(screen.getByRole('radio', { name: /nos vale/i })).toBeChecked()",
        "  expect(await screen.findByRole('alert')).toBeInTheDocument()",
        "  const bassHead = within(screen.getByRole('list', { name: /piezas/i })).getByText('Cabezal de bajo')",
        '  expect(bassHead).toBeInTheDocument()',
      ].join('\n'),
    ),
    rules: [
      'backline/named-elements',
      'backline/named-elements',
      'backline/named-elements',
    ],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: screenTest(
      [
        "  const acceptsShared = screen.getByRole('radio', { name: /nos vale/i })",
        '  expect(acceptsShared).toBeChecked()',
        "  const pieces = screen.getByRole('list', { name: /piezas/i })",
        "  const bassHead = within(pieces).getByText('Cabezal de bajo')",
        '  expect(bassHead).toBeInTheDocument()',
      ].join('\n'),
    ),
  },
  {
    rejects: 'a query passed directly to an action in a helper',
    path: HELPERS,
    rejected: helper(
      "  await user.click(screen.getByRole('button', { name: /publicar/i }))",
    ),
    rules: ['backline/named-elements'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: CLICK_PUBLISH,
  },
  {
    rejects: 'userEvent in a test file',
    path: TEST,
    rejected: `import userEvent from '@testing-library/user-event'\n${screenTest(
      "  const user = userEvent.setup()\n  const publishButton = screen.getByRole('button', { name: /publicar/i })\n  await user.click(publishButton)",
    )}`,
    rules: ['backline/interaction-in-helpers'],
    page: `${GUIDE}/patterns/interaction-helpers.md`,
    passes: screenTest('  await clickPublish()'),
  },
  {
    rejects: 'a userEvent.click() without userEvent.setup()',
    path: HELPERS,
    rejected: `${HELPER_IMPORTS}\n\nexport const clickPublish = async () => {\n  const publishButton = screen.getByRole('button', { name: /publicar/i })\n  await userEvent.click(publishButton)\n}\n`,
    rules: ['backline/interaction-in-helpers'],
    page: `${GUIDE}/patterns/interaction-helpers.md`,
    passes: CLICK_PUBLISH,
  },
  {
    rejects: 'a server.use() inside an it()',
    path: TEST,
    rejected: screenTest(
      "  server.use(http.get('/api/boards/:city', () => HttpResponse.json(boardEmptyMock)))",
    ),
    rules: ['backline/named-network-variants'],
    page: `${GUIDE}/patterns/api-mocks.md`,
    passes: `${IMPORTS}\n\nfunction withEmptyBoard() {\n  server.use(http.get('/api/boards/:city', () => HttpResponse.json(boardEmptyMock)))\n}\n\nit('shows a notice when the city has no posts', () => {\n  withEmptyBoard()\n  render(<BoardScreen />)\n})\n`,
  },
  {
    rejects: 'a call to a helper from helpers.ts',
    path: HELPERS,
    rejected: `${CLICK_PUBLISH}\nexport async function clickBack() {\n  const user = userEvent.setup()\n  const backLink = screen.getByRole('link', { name: /volver/i })\n  await user.click(backLink)\n}\n\nexport const publishAndGoBack = async () => {\n  await clickPublish()\n  await clickBack()\n}\n`,
    rules: ['backline/helpers-do-not-chain', 'backline/helpers-do-not-chain'],
    page: `${GUIDE}/patterns/interaction-helpers.md`,
    passes: `${CLICK_PUBLISH}\nexport async function clickBack() {\n  const user = userEvent.setup()\n  const backLink = screen.getByRole('link', { name: /volver/i })\n  await user.click(backLink)\n}\n`,
  },
]

it.each(GUARDS)(
  'rejects $rejects in a screen test, naming the page of the guide',
  async ({ path, rejected, rules, page }) => {
    const broken = await brokenBy(path, rejected)

    expect(broken.map(({ rule }) => rule)).toEqual(rules)
    for (const { message } of broken) expect(message).toContain(page)
  },
)

it.each(GUARDS)(
  'lets through what keeps the rule behind $rejects',
  async ({ path, passes }) => {
    const broken = await brokenBy(path, passes)

    expect(broken).toEqual([])
  },
)

// The same file, in the folder of a page, where its tests live.
function inAPage(path: string, code: string) {
  return {
    path: path.replace('src/features/board/', 'app/tablon/[city]/'),
    // From there, the shared code is one folder further up.
    code: code.replaceAll("'../../../shared/", "'../../../../src/shared/"),
  }
}

it.each(GUARDS)(
  'rejects $rejects in the tests of a page too',
  async ({ path, rejected, rules }) => {
    const page = inAPage(path, rejected)

    const broken = await brokenBy(page.path, page.code)

    expect(broken.map(({ rule }) => rule)).toEqual(rules)
  },
)

it.each(GUARDS)(
  'lets through, in the tests of a page, what keeps the rule behind $rejects',
  async ({ path, passes }) => {
    const page = inAPage(path, passes)

    const broken = await brokenBy(page.path, page.code)

    expect(broken).toEqual([])
  },
)

it('lets the tests of a public page replace the cache of the server', async () => {
  const broken = await brokenBy(
    'app/se-busca/[id]/__tests__/setupTests.ts',
    "import { vi } from 'vitest'\nvi.mock('next/cache', () => ({ cacheLife: () => undefined }))\n",
  )

  expect(broken).toEqual([])
})

it('lets a guard of the screen tests be skipped only by a comment that says why', async () => {
  const code = (comment: string) => screenTest(`  ${comment}\n  screen.debug()`)

  const withoutWhy = await brokenBy(
    TEST,
    code('// eslint-disable-next-line backline/no-debug'),
  )
  const withWhy = await brokenBy(
    TEST,
    code(
      '// eslint-disable-next-line backline/no-debug -- the role of the board is still unknown',
    ),
  )

  expect(withoutWhy.map(({ rule }) => rule)).toEqual([
    '@eslint-community/eslint-comments/require-description',
  ])
  expect(withWhy).toEqual([])
})
