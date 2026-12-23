// @vitest-environment node

import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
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

const TEST = 'app/tablon/[city]/__tests__/Board.test.tsx'
const HELPERS = 'app/tablon/[city]/__tests__/helpers.ts'
const SETUP = 'app/tablon/[city]/__tests__/setupTests.ts'
const GUIDE = 'docs/agents/testing/web'

const IMPORTS = [
  "import { server } from './setupTests'",
  "import { http, HttpResponse } from 'msw'",
  "import { expect, it, vi } from 'vitest'",
  "import { render, screen, waitFor, within } from '@/testing/render'",
  "import Page from '../page'",
  "import { clickPublish } from './helpers'",
  "import { boardEmptyMock } from './mocks'",
  'export { server, http, HttpResponse, expect, it, vi, render, screen, waitFor, within, Page, clickPublish, boardEmptyMock }',
].join('\n')

const HELPER_IMPORTS = [
  "import userEvent from '@testing-library/user-event'",
  "import { screen } from '@/testing/render'",
].join('\n')

// A page test that keeps every rule, and the code of the test.
const pageTest = (body: string) =>
  `${IMPORTS}\n\nit('shows the wanted posts of the city when the board opens', async () => {\n  render(<Page />)\n${body}\n})\n`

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
    rejected: `${IMPORTS}\ndescribe('filtering', () => {\n  it('shows the posts', () => {\n    render(<Page />)\n  })\n})\ndescribe.each([1])('paging %i', () => {\n  it('shows the posts', () => {\n    render(<Page />)\n  })\n})\n`,
    rules: ['backline/flat-tests', 'backline/flat-tests'],
    page: `${GUIDE}/style-rules/structure.md`,
    passes: pageTest(''),
  },
  {
    rejects:
      'a findByText as a loose wait, and a text query passed to within()',
    path: TEST,
    rejected: pageTest(
      "  await screen.findByText('Se busca en Bilbao')\n  const board = screen.getByText('Se busca en Bilbao')\n  const bassHead = within(board).getByText('Cabezal de bajo')\n  expect(bassHead).toBeInTheDocument()",
    ),
    rules: ['backline/text-does-not-locate', 'backline/text-does-not-locate'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: pageTest(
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
    rejected: pageTest(
      "  const board = screen.getByText('Se busca en Bilbao').closest('section')\n  expect(board).toBeInTheDocument()",
    ),
    rules: ['no-restricted-properties'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: pageTest(
      "  const board = screen.getByRole('list', { name: /se busca en bilbao/i })\n  expect(board).toBeInTheDocument()",
    ),
  },
  {
    rejects: 'toHaveClass, toHaveStyle, toMatchSnapshot and a data-state',
    path: TEST,
    rejected: pageTest(
      "  const tab = screen.getByRole('tab', { name: /bilbao/i })\n  expect(tab).toHaveClass('active')\n  expect(tab).toHaveStyle('color: red')\n  expect(tab).toHaveAttribute('data-state', 'active')\n  expect(tab).toMatchSnapshot()",
    ),
    rules: [
      'backline/perceived-state',
      'backline/perceived-state',
      'backline/perceived-state',
      'backline/perceived-state',
    ],
    page: `${GUIDE}/style-rules/assertion-syntax.md`,
    passes: pageTest(
      "  const tab = screen.getByRole('tab', { name: /bilbao/i })\n  expect(tab).toHaveAttribute('aria-selected', 'true')",
    ),
  },
  {
    rejects:
      'a setTimeout, and a waitFor without await, without expect, nested or with an action inside',
    path: TEST,
    rejected: pageTest(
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
    passes: pageTest(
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
    rejected: pageTest(
      "  vi.spyOn(globalThis, 'fetch')\n  vi.stubGlobal('fetch', vi.fn())",
    ),
    rules: ['backline/network-with-msw', 'backline/network-with-msw'],
    page: `${GUIDE}/style-rules/mock-restore.md`,
    passes: pageTest("  vi.spyOn(console, 'error')"),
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
      "import { texts } from '@/shared/texts/es'\nimport { texts as spanish } from '../../../../src/shared/texts/es'\nexport { texts, spanish }\n",
    rules: ['backline/written-values', 'backline/written-values'],
    page: `${GUIDE}/style-rules/hardcoded-values.md`,
    passes:
      "import { boardEmptyMock } from './mocks'\nexport { boardEmptyMock }\n",
  },
  {
    rejects: 'a screen.debug()',
    path: TEST,
    rejected: pageTest('  screen.debug()'),
    rules: ['backline/no-debug'],
    page: `${GUIDE}/style-rules/queries.md`,
    passes: pageTest(''),
  },
  {
    rejects: 'a query passed directly to expect(), to within() or to an action',
    path: TEST,
    rejected: pageTest(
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
    passes: pageTest(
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
    rejected: `import userEvent from '@testing-library/user-event'\n${pageTest(
      "  const user = userEvent.setup()\n  const publishButton = screen.getByRole('button', { name: /publicar/i })\n  await user.click(publishButton)",
    )}`,
    rules: ['backline/interaction-in-helpers'],
    page: `${GUIDE}/patterns/interaction-helpers.md`,
    passes: pageTest('  await clickPublish()'),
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
    rejected: pageTest(
      "  server.use(http.get('/api/boards/:city', () => HttpResponse.json(boardEmptyMock)))",
    ),
    rules: ['backline/named-network-variants'],
    page: `${GUIDE}/patterns/api-mocks.md`,
    passes: `${IMPORTS}\n\nfunction withEmptyBoard() {\n  server.use(http.get('/api/boards/:city', () => HttpResponse.json(boardEmptyMock)))\n}\n\nit('shows a notice when the city has no posts', () => {\n  withEmptyBoard()\n  render(<Page />)\n})\n`,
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
  'rejects $rejects in a page test, naming the page of the guide',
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

// The same file, in the folder of a journey, where the tests lived before.
function inAJourney(path: string, code: string) {
  return {
    path: path.replace('app/tablon/[city]/', 'src/features/board/'),
    // From there, the shared code is one folder closer.
    code: code.replaceAll("'../../../../src/shared/", "'../../../shared/"),
  }
}

it.each(GUARDS)(
  'rejects $rejects in the folder of a journey too',
  async ({ path, rejected, rules }) => {
    const journey = inAJourney(path, rejected)

    const broken = await brokenBy(journey.path, journey.code)

    expect(broken.map(({ rule }) => rule)).toEqual(rules)
  },
)

it.each(GUARDS)(
  'lets through, in the folder of a journey, what keeps the rule behind $rejects',
  async ({ path, passes }) => {
    const journey = inAJourney(path, passes)

    const broken = await brokenBy(journey.path, journey.code)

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

it('lets a guard of the page tests be skipped only by a comment that says why', async () => {
  const code = (comment: string) => pageTest(`  ${comment}\n  screen.debug()`)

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

const ORGANIZATION = `${GUIDE}/file-organization/index.md`

it.each([
  [
    'a screen, through the index of a journey',
    "import { GigSheetScreen } from '@/features/gig-sheet'",
  ],
  [
    'a view, by its path',
    "import { PieceView } from '@/features/gig-sheet/piece/PieceView'",
  ],
  ['a component of the UI package', "import { Button } from 'ui/button'"],
  ['another page', "import OtherPage from '../../other/page'"],
  [
    'a component of the shared code',
    "import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'",
  ],
])(
  'rejects a page test that imports %s, naming the guide',
  async (_what, line) => {
    const broken = await brokenBy(
      TEST,
      `${IMPORTS}\n${line}\nexport { Page }\n`,
    )

    const own = broken.filter(
      ({ rule }) => rule === 'backline/page-renders-only-its-page',
    )
    expect(own).toHaveLength(1)
    expect(own[0]?.message).toContain(ORGANIZATION)
  },
)

it('lets the test of a route import the route next to it, and nothing the page tests may not', async () => {
  const path = 'app/se-busca/[wanted]/tarjeta/__tests__/WantedCard.test.ts'
  const own = "import { GET } from '../route'\nexport { GET }\n"
  const other = "import { GET } from '../../otra/route'\nexport { GET }\n"
  const model =
    "import { cardOf } from '@/features/wanted-public/model/wanted-page'\nexport { cardOf }\n"

  const ownBroken = await brokenBy(path, own)
  const otherBroken = await brokenBy(path, other)
  const modelBroken = await brokenBy(path, model)

  expect(ownBroken).toEqual([])
  expect(otherBroken.map(({ rule }) => rule)).toEqual([
    'backline/page-renders-only-its-page',
  ])
  expect(modelBroken.map(({ rule }) => rule)).toContain(
    'backline/page-renders-only-its-page',
  )
})

it('lets the tests of a route replace the connection of the request', async () => {
  const broken = await brokenBy(
    'app/se-busca/[wanted]/tarjeta/__tests__/setupTests.ts',
    "import { vi } from 'vitest'\nvi.mock('next/server', () => ({ connection: () => Promise.resolve() }))\n",
  )

  expect(broken).toEqual([])
})

it('keeps the rules of the page tests in the test of a route', async () => {
  const broken = await brokenBy(
    'app/se-busca/[wanted]/tarjeta/__tests__/WantedCard.test.ts',
    "import { GET } from '../route'\nimport { expect, it } from 'vitest'\n\ndescribe('the card', () => {\n  it('is given', async () => {\n    const response = await GET(new Request('http://web.test'), { params: Promise.resolve({ wanted: '7' }) })\n    expect(response.status).toBe(200)\n  })\n})\n",
  )

  expect(broken.map(({ rule }) => rule)).toContain('backline/flat-tests')
})

const ROUTE_TESTS_GUIDE = `${GUIDE}/patterns/test-route.md`

it('lets the test of a route on the list import its route', async () => {
  const broken = await brokenBy(
    'app/se-busca/[wanted]/regenerar/__tests__/Regenerate.test.ts',
    "import { POST } from '../route'\nexport { POST }\n",
  )

  expect(broken).toEqual([])
})

it('rejects the test of a route that is not on the list, naming the guide', async () => {
  const broken = await brokenBy(
    'app/otra/[id]/__tests__/Other.test.ts',
    "import { GET } from '../route'\nexport { GET }\n",
  )

  expect(broken.map(({ rule }) => rule)).toEqual([
    'backline/page-renders-only-its-page',
  ])
  expect(broken[0]?.message).toContain(ROUTE_TESTS_GUIDE)
  expect(broken[0]?.message).toContain('Entorno:')
})

it('rejects a file in the tests folder of a route that is not on the list, naming the guide', async () => {
  const folder = 'app/route-outside-the-list'
  mkdirSync(join(import.meta.dirname, folder), { recursive: true })
  writeFileSync(
    join(import.meta.dirname, folder, 'route.ts'),
    'export const GET = () => new Response()\n',
  )

  try {
    const broken = await brokenBy(
      `${folder}/__tests__/helpers.ts`,
      'export const answer = 1\n',
    )

    expect(broken.map(({ rule }) => rule)).toEqual([
      'backline/page-renders-only-its-page',
    ])
    expect(broken[0]?.message).toContain(ROUTE_TESTS_GUIDE)
  } finally {
    rmSync(join(import.meta.dirname, folder), { recursive: true })
  }
})

it('lets a page test import its page and the shared code of the tests', async () => {
  const broken = await brokenBy(TEST, pageTest(''))

  expect(broken).toEqual([])
})

it('lets the test of a layout import the layout next to it', async () => {
  const broken = await brokenBy(
    'app/(session)/__tests__/Gigs.Session.test.tsx',
    "import Layout from '../layout'\nexport { Layout }\n",
  )

  expect(broken).toEqual([])
})

it('rejects a test that imports from the __tests__ of another page, naming the guide', async () => {
  const broken = await brokenBy(
    TEST,
    "import { boardMock } from '../../tablon-2/__tests__/mocks'\nexport { boardMock }\n",
  )

  expect(broken.map(({ rule }) => rule)).toEqual(['backline/tests-stand-alone'])
  expect(broken[0]?.message).toContain(ORGANIZATION)
})

it('rejects a test of a journey that imports from the __tests__ of another, by its alias', async () => {
  const broken = await brokenBy(
    'src/features/board/__tests__/Board.test.tsx',
    "import { boardMock } from '@/features/other/__tests__/mocks'\nexport { boardMock }\n",
  )

  expect(broken.map(({ rule }) => rule)).toContain('backline/tests-stand-alone')
})

it('rejects a test that imports from the __tests__ of the folder above', async () => {
  const broken = await brokenBy(
    'app/tablon/[city]/__tests__/Board.test.tsx',
    "import { mock } from '../../__tests__/mocks'\nexport { mock }\n",
  )

  expect(broken.map(({ rule }) => rule)).toEqual(['backline/tests-stand-alone'])
  expect(broken[0]?.message).toContain(ORGANIZATION)
})

it('lets a test import the common code of src/testing and its own folder', async () => {
  const broken = await brokenBy(
    TEST,
    "import { render } from '@/testing/render'\nimport { mock } from './mocks'\nexport { render, mock }\n",
  )

  expect(broken).toEqual([])
})
