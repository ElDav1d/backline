// @vitest-environment node

import { ESLint } from 'eslint'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import tseslint from 'typescript-eslint'
import { expect, it } from 'vitest'

// The web's own lint configuration, without the rules that need the types:
// the files below exist only in these tests.
const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfig: tseslint.configs.disableTypeChecked,
})

async function rulesBroken(path: string, code: string): Promise<string[]> {
  const [linted] = await eslint.lintText(code, { filePath: path })
  return (linted?.messages ?? []).map(({ ruleId }) => ruleId ?? 'parsing')
}

async function messagesOf(
  path: string,
  code: string,
  rule: string,
): Promise<string[]> {
  const [linted] = await eslint.lintText(code, { filePath: path })
  return (linted?.messages ?? [])
    .filter(({ ruleId }) => ruleId === rule)
    .map(({ message }) => message)
}

it('rejects a view that imports the data role', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "import { useGigSheet } from '../data/gig-sheet'\nexport { useGigSheet }\n",
  )

  expect(broken).toEqual(['backline/layers'])
})

it('rejects a view that queries the data cache', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "import { useQuery } from '@tanstack/react-query'\nexport { useQuery }\n",
  )

  expect(broken).toEqual(['backline/layers'])
})

it('rejects a model that imports React', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/model/gig-sheet.ts',
    "import { useState } from 'react'\nexport { useState }\n",
  )

  expect(broken).toEqual(['backline/layers'])
})

it('rejects a JavaScript file, which the rules of the web do not reach', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.jsx',
    "import { useQuery } from '@tanstack/react-query'\nexport { useQuery }\n",
  )

  expect(broken).toEqual(['no-restricted-syntax'])
})

it('rejects a component that calls the network on its own', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "export function GigSheetView() {\n  void fetch('/api/gig-sheets')\n  return null\n}\n",
  )

  expect(broken).toEqual(['no-restricted-globals'])
})

it('rejects a component that calls the network through window or globalThis', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "export function GigSheetView() {\n  void globalThis.fetch('/api/gig-sheets')\n  void window.fetch('/api/gig-sheets')\n  return null\n}\n",
  )

  expect(broken).toEqual([
    'no-restricted-properties',
    'no-restricted-properties',
  ])
})

it('rejects a comment that turns a rule off without saying why, and lets one that says why through', async () => {
  const code = (comment: string) =>
    `export function GigSheetView() {\n  ${comment}\n  void fetch('/api/gig-sheets')\n  return null\n}\n`

  const withoutWhy = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    code('// eslint-disable-next-line no-restricted-globals'),
  )
  const withoutRule = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    code('// eslint-disable-next-line -- the probe of the health check'),
  )
  const withWhy = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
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

it('lets the data role call the API', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/data/gig-sheet.ts',
    "export const readGigSheet = () => fetch('/api/gig-sheets')\n",
  )

  expect(broken).toEqual([])
})

it('rejects a journey that imports the insides of another', async () => {
  const broken = await rulesBroken(
    'src/features/deal/deal/DealScreen.tsx',
    "import { stateOf } from '@/features/gig-sheet/model/gig-sheet'\nimport { GigSheetView } from '../../gig-sheet/views/GigSheetView'\nexport { stateOf, GigSheetView }\n",
  )

  expect(broken).toEqual(['backline/layers', 'backline/layers'])
})

it('lets a journey and a route import another journey through its index or its public entry', async () => {
  const broken = await rulesBroken(
    'app/hoja/page.tsx',
    "import { GigSheetScreen } from '@/features/gig-sheet'\nimport { readGigSheetOnServer } from '@/features/gig-sheet/public'\nexport { GigSheetScreen, readGigSheetOnServer }\n",
  )

  expect(broken).toEqual([])
})

it('rejects a model that imports a view, the screen or the data role', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/model/gig-sheet.ts',
    "import { GigSheetView } from '../views/GigSheetView'\nimport { GigSheetScreen } from '..'\nimport { readGigSheet } from '../data/gig-sheet'\nexport { GigSheetView, GigSheetScreen, readGigSheet }\n",
  )

  expect(broken).toEqual([
    'backline/layers',
    'backline/layers',
    'backline/layers',
  ])
})

it('rejects a view that imports the screen, the data role or another journey, even through its index', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/gig-sheet/GigSheetView.tsx',
    "import { GigSheetScreen } from './GigSheetScreen'\nimport { readGigSheet } from '../data/gig-sheet'\nimport { DealScreen } from '@/features/deal'\nexport { GigSheetScreen, readGigSheet, DealScreen }\n",
  )

  expect(broken).toEqual([
    'backline/layers',
    'backline/layers',
    'backline/layers',
  ])
})

it('rejects a shared file that imports a journey, unless it is a test', async () => {
  const code =
    "import { GigSheetScreen } from '@/features/gig-sheet'\nexport { GigSheetScreen }\n"

  const inCode = await rulesBroken('src/shared/lib/dates.ts', code)
  const inTest = await rulesBroken('src/shared/lib/dates.test.ts', code)

  expect(inCode).toEqual(['backline/layers'])
  expect(inTest).toEqual([])
})

it('lets the screen import the data role, the model and the views', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/gig-sheet/GigSheetScreen.tsx',
    "import { useGigSheet } from '../data/gig-sheet'\nimport { gigSheetOf } from '../model/gig-sheet'\nimport { GigSheetView } from './GigSheetView'\nexport { useGigSheet, gigSheetOf, GigSheetView }\n",
  )

  expect(broken).toEqual([])
})

it('lets a view import the model, other views, the UI components and the texts', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "import type { GigSheet } from '../model/gig-sheet'\nimport { PieceRow } from './PieceRow'\nimport { Button } from 'ui'\nimport { texts } from '@/shared/texts/es'\nexport type { GigSheet }\nexport { PieceRow, Button, texts }\n",
  )

  expect(broken).toEqual([])
})

it('lets a view import the files of the ui role of its journey', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "import { PieceBadge } from '../ui/PieceBadge'\nexport { PieceBadge }\n",
  )

  expect(broken).toEqual([])
})

it('lets a file of the ui role import the UI components and other files of its ui role', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/ui/PieceBadge.tsx',
    "import { Button } from 'ui'\nimport { Dot } from './Dot'\nexport { Button, Dot }\n",
  )

  expect(broken).toEqual([])
})

it('rejects a file of the ui role that imports the model, the data role, the screen or the views', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/ui/PieceBadge.tsx',
    "import { daysLeft } from '../model/deadline'\nimport { readGigSheet } from '../data/gig-sheet'\nimport { GigSheetScreen } from '..'\nimport { PieceRow } from '../views/PieceRow'\nexport { daysLeft, readGigSheet, GigSheetScreen, PieceRow }\n",
  )

  expect(broken).toEqual([
    'backline/layers',
    'backline/layers',
    'backline/layers',
    'backline/layers',
  ])
})

it.each([
  [
    '@tanstack/react-query',
    "import { useQuery } from '@tanstack/react-query'\nexport { useQuery }\n",
  ],
  [
    '@/shared/api',
    "import { client } from '@/shared/api/client'\nexport { client }\n",
  ],
  [
    'next/navigation',
    "import { useRouter } from 'next/navigation'\nexport { useRouter }\n",
  ],
  [
    'a file of app/',
    "import { page } from '../../../../app/page'\nexport { page }\n",
  ],
])('rejects a file of the ui role that imports %s', async (_name, code) => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/ui/PieceBadge.tsx',
    code,
  )

  expect(broken).toEqual(['backline/layers'])
})

it('rejects a journey that imports the ui role of another, unless through its index', async () => {
  const broken = await rulesBroken(
    'src/features/deal/deal/DealScreen.tsx',
    "import { PieceBadge } from '@/features/gig-sheet/ui/PieceBadge'\nimport { GigSheetScreen } from '@/features/gig-sheet'\nexport { PieceBadge, GigSheetScreen }\n",
  )

  expect(broken).toEqual(['backline/layers'])
})

it('lets the model import only itself and the types of the API', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/model/gig-sheet.ts',
    "import type { components } from '@/shared/api/schema'\nimport { daysLeft } from './deadline'\nexport type GigSheet = components['schemas']['GigSheet']\nexport { daysLeft }\n",
  )

  expect(broken).toEqual([])
})

it('rejects a server action', async () => {
  const broken = await rulesBroken(
    'src/features/deal/data/deal.ts',
    "'use server'\nexport async function cancelDeal() {}\n",
  )

  expect(broken).toEqual(['backline/presentation-only'])
})

it('rejects access to the database', async () => {
  const broken = await rulesBroken(
    'src/features/deal/data/deal.ts',
    "import { Pool } from 'pg'\nexport const pool = new Pool({ connectionString: process.env.DATABASE_URL })\n",
  )

  expect(broken).toEqual([
    'backline/presentation-only',
    'backline/presentation-only',
  ])
})

it('rejects a function that decides a permission', async () => {
  const broken = await rulesBroken(
    'src/features/deal/model/deal.ts',
    'export function canCancel(state: string) {\n  return state !== "reconfirmed"\n}\n',
  )

  expect(broken).toEqual(['backline/presentation-only'])
})

it('rejects a method or a property that decides a permission', async () => {
  const broken = await rulesBroken(
    'src/features/deal/model/deal.ts',
    'export class Deal {\n  canEdit() {\n    return true\n  }\n}\nexport const actions = { canDelete: () => true }\n',
  )

  expect(broken).toEqual([
    'backline/presentation-only',
    'backline/presentation-only',
  ])
})

it('rejects the database address however it is read', async () => {
  const broken = await rulesBroken(
    'src/features/deal/data/deal.ts',
    "const { DATABASE_URL } = process.env\nexport const address = [DATABASE_URL, process.env['DATABASE_URL']]\n",
  )

  expect(broken).toEqual([
    'backline/presentation-only',
    'backline/presentation-only',
  ])
})

it('rejects a util or helper folder and a util file, whatever their case, and lets a helpers file through', async () => {
  const code = 'export const half = (value: number) => value / 2\n'

  const broken = await Promise.all(
    [
      'src/shared/util/dates.ts',
      'src/shared/helper/dates.ts',
      'src/shared/Utils/dates.ts',
      'src/shared/lib/util.ts',
      'src/shared/lib/helpers.ts',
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

it('rejects a utils file', async () => {
  const broken = await rulesBroken(
    'src/shared/lib/utils.ts',
    'export const half = (value: number) => value / 2\n',
  )

  expect(broken).toEqual(['no-restricted-syntax'])
})

it('rejects a helpers folder', async () => {
  const broken = await rulesBroken(
    'src/shared/helpers/dates.ts',
    'export const half = (value: number) => value / 2\n',
  )

  expect(broken).toEqual(['no-restricted-syntax'])
})

it('rejects a test file in a model folder', async () => {
  const broken = await rulesBroken(
    'src/features/deal/model/deal.test.ts',
    "import { expect, it } from 'vitest'\nit('adds', () => {\n  expect(1 + 1).toBe(2)\n})\n",
  )

  expect(broken).toEqual(['no-restricted-syntax'])
})

it('lets the model be written without a test next to it', async () => {
  const broken = await rulesBroken(
    'src/features/deal/model/deal.ts',
    'export const half = (value: number) => value / 2\n',
  )

  expect(broken).toEqual([])
})

it('rejects a test that locates by a selector or by a test id', async () => {
  const broken = await rulesBroken(
    'src/features/deal/__tests__/Deal.test.tsx',
    "import { render, screen } from '@testing-library/react'\nconst { container, getByTestId } = render(null)\nexport const found = [container.querySelector('button'), getByTestId('state'), screen.getByText('x').closest('li')]\n",
  )

  expect(broken).toEqual([
    'no-restricted-properties',
    'no-restricted-properties',
    'no-restricted-properties',
  ])
})

it('rejects a synonym that the glossary forbids, in any name or file name', async () => {
  const broken = await rulesBroken(
    'src/features/booking/model/booking.ts',
    'export interface Gig {\n  showDate: string\n}\nexport const concerts: Gig[] = []\n',
  )

  expect(broken).toEqual([
    'backline/vocabulary',
    'backline/vocabulary',
    'backline/vocabulary',
    'backline/vocabulary',
  ])
})

it('rejects a synonym that the glossary forbids in a configuration file of the root', async () => {
  const broken = await rulesBroken(
    'next.config.ts',
    'export const concerts: string[] = []\n',
  )

  expect(broken).toEqual(['backline/vocabulary'])
})

it('lets a forbidden word keep its technical sense only where the code speaks that technology', async () => {
  const code = 'export const response = await fetch("/api/health")\n'

  const inData = await rulesBroken(
    'src/features/api-status/data/health.ts',
    code,
  )
  const inModel = await rulesBroken(
    'src/features/api-status/model/health.ts',
    code.replace('await fetch("/api/health")', 'null'),
  )

  expect(inData).toEqual([])
  expect(inModel).toEqual(['backline/vocabulary'])
})

it('lets the event of the interface through in a view and in the helpers of a test', async () => {
  const inView = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    'export function GigSheetView({ onSave }: { onSave: () => void }) {\n  return <button onClick={(event) => { event.preventDefault(); onSave() }} />\n}\n',
  )
  const inHelpers = await rulesBroken(
    'src/features/gig-sheet/__tests__/helpers.ts',
    "import userEvent from '@testing-library/user-event'\nexport const user = userEvent.setup()\n",
  )

  expect(inView).toEqual([])
  expect(inHelpers).toEqual([])
})

it('rejects an event in the model, in the data role and in the API types', async () => {
  const code = 'export function saved(event: Event) {\n  return event.type\n}\n'

  const broken = await Promise.all(
    [
      'src/features/gig-sheet/model/gig-sheet.ts',
      'src/features/gig-sheet/data/gig-sheet.ts',
      'src/shared/api/client.ts',
    ].map((path) => rulesBroken(path, code)),
  )

  expect(broken).toEqual([
    ['backline/vocabulary'],
    ['backline/vocabulary'],
    ['backline/vocabulary'],
  ])
})

it('lints with the web configuration in the check, even in a folder that brings its own', () => {
  const folder = join(import.meta.dirname, 'src/features/lint-probe')
  const file = join(folder, 'model/probe.ts')
  const { scripts } = JSON.parse(
    readFileSync(join(import.meta.dirname, 'package.json'), 'utf8'),
  ) as { scripts: { check: string } }
  const command = scripts.check
    .split('&&')
    .map((step) => step.trim().split(/\s+/))
    .find(([tool]) => tool === 'eslint')
  mkdirSync(join(folder, 'model'), { recursive: true })
  try {
    writeFileSync(
      join(folder, 'eslint.config.mjs'),
      "export default [{ files: ['**/*.ts'] }]\n",
    )
    writeFileSync(
      file,
      "import { useState } from 'react'\nexport { useState }\n",
    )

    const linted = spawnSync(
      join(import.meta.dirname, 'node_modules/.bin/eslint'),
      [...(command ?? []).slice(1).filter((arg) => arg !== '.'), file],
      { cwd: import.meta.dirname, encoding: 'utf8' },
    )

    expect(linted.stdout).toContain('backline/layers')
    expect(linted.status).toBe(1)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)

it('leaves out the service worker that the build writes', async () => {
  const ignored = await eslint.isPathIgnored('public/sw.js')

  expect(ignored).toBe(true)
})

it('leaves out what the build keeps in .next', async () => {
  const ignored = await eslint.isPathIgnored('.next/server/app/page.js')

  expect(ignored).toBe(true)
})

// What a rule of the folders, the screens and the components says, and no
// other: the code of these tests is not written to pass them all.
const OF_THE_SCREENS = new Set([
  'backline/layers',
  'backline/journey-root-only-folders',
  'backline/screen-declares-only-its-component',
  'backline/screen-property-does-not-decide',
  'backline/no-jsx-function-in-component',
])

async function screenRulesBroken(
  path: string,
  code: string,
): Promise<string[]> {
  const broken = await rulesBroken(path, code)
  return broken.filter((rule) => OF_THE_SCREENS.has(rule))
}

// The folders of the screens: the name of a file says its role.
it('rejects a view of a screen that imports the data role, and lets its screen import it', async () => {
  const view = await screenRulesBroken(
    'src/features/gig-sheet/day/DayView.tsx',
    "import { useGigSheet } from '../data/gig-sheet'\nexport { useGigSheet }\n",
  )
  const screen = await screenRulesBroken(
    'src/features/gig-sheet/day/DayScreen.tsx',
    "import { useGigSheet } from '../data/gig-sheet'\nexport { useGigSheet }\n",
  )

  expect(view).toEqual(['backline/layers'])
  expect(screen).toEqual([])
})

it('rejects a view of a screen that imports its screen, and lets it import the views next to it', async () => {
  const screen = await screenRulesBroken(
    'src/features/gig-sheet/day/DayCarry.tsx',
    "import { DayScreen } from './DayScreen'\nexport { DayScreen }\n",
  )
  const view = await screenRulesBroken(
    'src/features/gig-sheet/day/DayBody.tsx',
    "import { DayCarry } from './DayCarry'\nexport { DayCarry }\n",
  )

  expect(screen).toEqual(['backline/layers'])
  expect(view).toEqual([])
})

it('rejects a model that imports a view of a screen', async () => {
  const broken = await screenRulesBroken(
    'src/features/gig-sheet/model/day-shown.ts',
    "import type { DayShown } from '../day/DayView'\nexport type { DayShown }\n",
  )

  expect(broken).toEqual(['backline/layers'])
})

it('rejects a hook of a screen that imports nothing from another journey but its index, and a view of its folder that asks for the data', async () => {
  const hook = await screenRulesBroken(
    'src/features/gig-sheet/day/useDay.ts',
    "import { useGigSheet } from '../data/gig-sheet'\nimport { signedIn } from '@/features/sign-in/data/sign-in'\nexport { useGigSheet, signedIn }\n",
  )

  expect(hook).toEqual(['backline/layers'])
})

it('rejects a file loose in the root of a journey, and lets its index and its public entry through', async () => {
  const loose = await screenRulesBroken(
    'src/features/gig-sheet/DayScreen.tsx',
    'export function DayScreen() {\n  return null\n}\n',
  )
  const index = await screenRulesBroken(
    'src/features/gig-sheet/index.ts',
    "export { DayScreen } from './day/DayScreen'\n",
  )
  const entry = await screenRulesBroken(
    'src/features/gig-sheet/public.ts',
    "export { DayScreen } from './day/DayScreen'\n",
  )
  const inside = await screenRulesBroken(
    'src/features/gig-sheet/day/DayScreen.tsx',
    'export function DayScreen() {\n  return null\n}\n',
  )

  expect(loose).toEqual(['backline/journey-root-only-folders'])
  expect(index).toEqual([])
  expect(entry).toEqual([])
  expect(inside).toEqual([])
})

it('rejects a function declared outside the component of a screen, and lets its component and its types through', async () => {
  const code = (declaration: string) =>
    `${declaration}\nexport function DayScreen() {\n  return null\n}\n`
  const wrong = [
    'function whenOf(day: Date) {\n  return day\n}',
    'export function whenOf(day: Date) {\n  return day\n}',
    'const whenOf = (day: Date) => day',
    'export const whenOf = function (day: Date) {\n  return day\n}',
  ]

  for (const declaration of wrong) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayScreen.tsx',
      code(declaration),
    )

    expect(broken, declaration).toEqual([
      'backline/screen-declares-only-its-component',
    ])
  }
  const types = await screenRulesBroken(
    'src/features/gig-sheet/day/DayScreen.tsx',
    code(
      "interface Props {\n  day: string\n}\nconst WHEN = 'day'\nexport type { Props }\nexport { WHEN }",
    ),
  )
  expect(types).toEqual([])
})

it('lets a file that is not a screen declare functions', async () => {
  const broken = await screenRulesBroken(
    'src/features/gig-sheet/day/DayView.tsx',
    'function whenOf(day: Date) {\n  return day\n}\nexport function DayView() {\n  return whenOf(new Date())\n}\n',
  )

  expect(broken).toEqual([])
})

it('rejects a function that returns JSX declared inside a component, and lets a callback, a value and a function that decides through', async () => {
  const code = (inside: string) =>
    `export function DayView({ items }: { items: string[] }) {\n${inside}\n  return null\n}\n`
  const wrong = [
    '  const block = () => <p>a</p>',
    '  const block = () => {\n    if (items.length === 0) return null\n    return <p>a</p>\n  }',
    '  function block() {\n    return <p>a</p>\n  }',
    '  const block = (flag: boolean) => flag && <p>a</p>',
  ]

  for (const inside of wrong) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayView.tsx',
      code(inside),
    )

    expect(broken, inside).toEqual(['backline/no-jsx-function-in-component'])
  }
  const allowed = [
    '  const lines = items.map((item) => <p key={item}>{item}</p>)',
    '  const header = <h1>a</h1>',
    '  const label = () => {\n    if (items.length === 0) return undefined\n    return items[0]\n  }',
  ]
  for (const inside of allowed) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayView.tsx',
      code(inside),
    )

    expect(broken, inside).toEqual([])
  }
})

it('rejects a decision written in a property of a screen, and lets a name, a member, a call, a literal and an arrow function through', async () => {
  const code = (property: string) =>
    `export function DayScreen({ read, id, go }: { read: { data: number | undefined; isPending: boolean }; id: string | null; go: (href: string) => void }) {\n  return <Day ${property} />\n}\n`
  const wrong = [
    'failed={read.data === undefined}',
    'failed={read.data !== undefined}',
    'failed={read.data > 1}',
    'loading={!read.isPending}',
    'loading={read.isPending && id !== null}',
    'loading={read.isPending || id === null}',
    "name={id ?? 'none'}",
    "name={(read.data ?? '').toLocaleLowerCase('es')}",
    "name={nameOf(id ?? 'none')}",
    'loading={isLoading(!read.isPending)}',
    'loading={isLoading({ pending: read.isPending || id === null })}',
    "names={['day', id ?? 'none']}",
    "names={[...(id ?? 'none')]}",
    "back={{ name: id ?? 'none', onGo: () => go('/') }}",
    'name={`day ${id === null}`}',
    'name={(id !== null) as unknown as string}',
  ]
  for (const property of wrong) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayScreen.tsx',
      code(property),
    )

    expect(broken, property).toEqual([
      'backline/screen-property-does-not-decide',
    ])
  }
  const allowed = [
    'loading={read.isPending}',
    'loading={id}',
    'loading={isLoading(read, id)}',
    'loading={isLoading({ pending: read.isPending, id })}',
    'names={[nameOf(id), read.data]}',
    "back={{ href: '/', onGo: () => { if (id !== null) go(id ?? '/') } }}",
    'name="day"',
    'count={3}',
    'onGo={(href) => {\n go(href)\n }}',
  ]
  for (const property of allowed) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayScreen.tsx',
      code(property),
    )

    expect(broken, property).toEqual([])
  }
})

it('looks inside a function of a property that is called at once or given to a call, and lets the one that is given to be called later through', async () => {
  const code = (property: string) =>
    `export function DayScreen({ list, id, go }: { list: (string | null)[]; id: string | null; go: (href: string) => void }) {\n  return <Day ${property} />\n}\n`
  const wrong = [
    "name={(() => id ?? 'none')()}",
    "name={(function () { return id ?? 'none' })()}",
    "name={(() => { if (id === null) return 'none'; return id })()}",
    "names={list.map((one) => one ?? '')}",
    'names={list.filter((one) => one !== null)}',
    "names={namesOf(list, (one) => one ?? '')}",
    "names={new Names((one) => one ?? '')}",
    "names={[() => id ?? 'none']}",
    "back={{ name: (() => id ?? 'none')() }}",
    "back={{ names: list.map((one) => one ?? '') }}",
    "onGo={later(() => { go(id ?? '/') })}",
    "back={{ [id ?? 'none']: () => { go('/') } }}",
  ]
  for (const property of wrong) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayScreen.tsx',
      code(property),
    )

    expect(broken, property).toEqual([
      'backline/screen-property-does-not-decide',
    ])
  }
  const allowed = [
    'name={(() => nameOf(id))()}',
    'names={list.map((one) => nameOf(one))}',
    'names={list.filter((one) => isNamed(one))}',
    'names={namesOf(list, (one) => nameOf(one))}',
    'names={new Names((one) => nameOf(one))}',
    'names={[() => nameOf(id)]}',
    'onGo={later(() => { go(hrefOf(id)) })}',
    "onGo={() => { go(id ?? '/') }}",
    "onGo={function () { go(id ?? '/') }}",
    "back={{ onGo: () => { go(id ?? '/') } }}",
    "back={{ onGo() { go(id ?? '/') } }}",
    "back={{ sheet: { onGo: () => { go(id ?? '/') } } }}",
    "rows={list.map((one) => ({ onGo: () => { go(one ?? '/') } }))}",
  ]
  for (const property of allowed) {
    const broken = await screenRulesBroken(
      'src/features/gig-sheet/day/DayScreen.tsx',
      code(property),
    )

    expect(broken, property).toEqual([])
  }
})

it('names the guide in the message of a decision written in a property of a screen', async () => {
  const messages = await messagesOf(
    'src/features/gig-sheet/day/DayScreen.tsx',
    'export function DayScreen({ a }: { a: boolean }) {\n  return <Day failed={!a} />\n}\n',
    'backline/screen-property-does-not-decide',
  )

  expect(messages).toHaveLength(1)
  expect(messages[0]).toContain('docs/agents/web.md')
})

it('lets a view write a decision in a property', async () => {
  const broken = await screenRulesBroken(
    'src/features/gig-sheet/day/DayView.tsx',
    'export function DayView({ a }: { a: number }) {\n  return <Day failed={a === 1} />\n}\n',
  )

  expect(broken).toEqual([])
})

const VIEW = 'src/features/gig-sheet/views/GigSheetView.tsx'

it('rejects an import of a library that composes classes', async () => {
  for (const library of [
    'clsx',
    'classnames',
    'class-variance-authority',
    'tailwind-merge',
  ]) {
    const broken = await rulesBroken(
      VIEW,
      `import compose from '${library}'\nexport { compose }\n`,
    )

    expect(broken, library).toEqual(['backline/no-class-libraries'])
  }
})

it('rejects a className that is not an access to the styles module', async () => {
  const wrong = [
    'className="root"',
    'className={`root ${kind}`}',
    'className={kind ? styles.a : styles.b}',
    "className={styles.root + ' ' + styles.a}",
    "className={styles['root']}",
    'className={styles.root ?? styles.a}',
  ]

  for (const attribute of wrong) {
    const broken = await rulesBroken(
      VIEW,
      `export const A = ({ kind, styles }: { kind: boolean; styles: Record<string, string> }) => <div ${attribute} />\n`,
    )

    expect(
      broken.filter((rule) => rule === 'backline/class-name-is-styles'),
      attribute,
    ).toEqual(['backline/class-name-is-styles'])
  }
})

it('accepts a className that reads a class of the styles module', async () => {
  const broken = await rulesBroken(
    VIEW,
    'export const A = ({ styles }: { styles: Record<string, string> }) => <div className={styles.root} />\n',
  )

  expect(broken).toEqual([])
})

const TERNARY = 'backline/readable-ternaries'
const NESTED = 'backline/no-nested-ternary'

async function ternariesBroken(path: string, code: string): Promise<number> {
  const broken = await rulesBroken(path, code)
  return broken.filter((rule) => rule === TERNARY || rule === NESTED).length
}

const WITH_PROPS = 'const a = 1\nconst b = 2\nconst c = 3\n'

it('rejects a ternary inside another, whatever the circumstance', async () => {
  const wrong = [
    'const x = a ? (b ? 1 : 2) : 3\n',
    'const x = a ? 1 : b ? 2 : 3\n',
    'const x = (a ? b : c) ? 1 : 2\n',
    'const x = a ? [b].map((item) => (item ? 1 : 2)) : []\n',
  ]

  for (const code of wrong) {
    const count = await ternariesBroken(VIEW, WITH_PROPS + code)

    expect(count, code).toBeGreaterThan(0)
  }
})

it('rejects a ternary with a branch that is undefined or null', async () => {
  const wrong = [
    'const x = a ? 1 : undefined\n',
    'const x = a ? undefined : 1\n',
    'const x = a ? 1 : null\n',
    'const x = a ? null : 1\n',
  ]

  for (const code of wrong) {
    const count = await ternariesBroken(VIEW, WITH_PROPS + code)

    expect(count, code).toBe(1)
  }
})

it('rejects a ternary mixed with ??, || or &&, in either direction', async () => {
  const wrong = [
    'const x = (a ?? b) ? 1 : 2\n',
    'const x = a ? (b ?? c) : 2\n',
    'const x = a ? 1 : (b || c)\n',
    'const x = a && b ? 1 : 2\n',
    'const x = (a ? 1 : 2) ?? 3\n',
    'const x = a || (b ? 1 : 2)\n',
    'const x = a && (b ? 1 : 2)\n',
    'const x = (a ?? 0) > 0 ? 1 : 2\n',
    'const x = !(a && b) ? 1 : 2\n',
    'const x = a ? `the ${b ?? c}` : 2\n',
    'const x = a ? String(b ?? c) : 2\n',
    'const x = a && String(b ? 1 : 2)\n',
  ]

  for (const code of wrong) {
    const count = await ternariesBroken(VIEW, WITH_PROPS + code)

    expect(count, code).toBe(1)
  }
})

it('rejects a ternary inside a JSX attribute, even a simple one', async () => {
  const wrong = [
    '<input value={a ? b : c} />',
    '<input onChange={() => (a ? b : c)} />',
    '<input {...(a ? { value: b } : { value: c })} />',
  ]

  for (const attribute of wrong) {
    const count = await ternariesBroken(
      VIEW,
      `${WITH_PROPS}export const A = () => ${attribute}\n`,
    )

    expect(count, attribute).toBe(1)
  }
})

it('leaves a simple ternary alone, between two short things', async () => {
  const right = [
    'export const A = () => <p>{a ? b : c}</p>\n',
    "export const B = () => <p>{a > 0 ? 'one' : 'many'}</p>\n",
    "export const x = a === b ? 'yes' : 'no'\n",
    "export const y = [a, b].map((item) => (item > 1 ? 'big' : 'small'))\n",
  ]

  for (const code of right) {
    const count = await ternariesBroken(VIEW, WITH_PROPS + code)

    expect(count, code).toBe(0)
  }
})

it('says in each message where the rule is written', async () => {
  const [linted] = await eslint.lintText(
    `${WITH_PROPS}const x = a ? (b ? 1 : 2) : undefined\nconst y = a ? 1 : null\nconst z = (a ?? b) ? 1 : 2\nexport const A = () => <i title={a ? 'b' : 'c'} />\n`,
    { filePath: VIEW },
  )
  const messages = (linted?.messages ?? [])
    .filter(({ ruleId }) => ruleId === TERNARY || ruleId === NESTED)
    .map(({ message }) => message)

  expect(messages.length).toBeGreaterThanOrEqual(4)
  for (const message of messages)
    expect(message).toContain(
      'docs/agents/web/conditionals.md, «Los ternarios»',
    )
})

it('does not let a comment turn off the rule of the nested ternaries, and lets one turn off the others', async () => {
  const code = (rule: string, line: string) =>
    `${WITH_PROPS}// eslint-disable-next-line ${rule} -- a reason\n${line}\n`

  const aboutTernaries = (broken: string[]) =>
    broken.filter((rule) => /ternar|eslint-comments/.test(rule))
  const nested = aboutTernaries(
    await rulesBroken(
      VIEW,
      code(
        'backline/no-nested-ternary',
        'export const x = a ? (b ? 1 : 2) : 3',
      ),
    ),
  )
  const other = aboutTernaries(
    await rulesBroken(
      VIEW,
      code('backline/readable-ternaries', 'export const x = a ? 1 : undefined'),
    ),
  )

  expect(nested).toEqual([
    '@eslint-community/eslint-comments/no-restricted-disable',
  ])
  expect(other).toEqual([])
})

const NULLISH = 'backline/readable-nullish'

async function nullishBroken(path: string, code: string): Promise<string[]> {
  const broken = await rulesBroken(path, code)
  return broken.filter((rule) => rule === NULLISH)
}

const WITH_FORM =
  'declare const form: { day?: string; read?: (day: string) => string } | null\ndeclare const a: string | null\ndeclare const b: string | null\n'

it('rejects a ?. next to a ?? in the same expression, in the web and at any depth', async () => {
  const wrong = [
    "export const x = form?.day ?? ''\n",
    "export const x = (form?.day ?? '').trim()\n",
    "export const x = String(form?.day) ?? ''\n",
    'export const x = a ?? form?.day\n',
    "export const x = form?.read?.(a ?? '')\n",
    'export const x = (a ?? b)?.length\n',
    "export const x = form?.day === (a ?? '')\n",
    "export const x = `${form?.day} ${a ?? ''}`\n",
    "export const x = { day: form?.day ?? '' }\n",
    "export const x = () => form?.day ?? ''\n",
  ]

  for (const path of [
    VIEW,
    'src/features/gig-sheet/model/day.ts',
    'src/features/gig-sheet/day/DayScreen.tsx',
    'src/shared/focus/focus.ts',
    'app/page.tsx',
  ])
    for (const code of wrong) {
      const broken = await nullishBroken(path, WITH_FORM + code)

      expect(broken, `${path}: ${code}`).toEqual([NULLISH])
    }
})

it('rejects two ?? chained', async () => {
  const wrong = [
    "export const x = a ?? b ?? ''\n",
    "export const x = a ?? (b ?? '')\n",
    "export const x = (a ?? b)!.trim() ?? ''\n",
  ]

  for (const code of wrong) {
    const broken = await nullishBroken(VIEW, WITH_FORM + code)

    expect(broken, code).toEqual([NULLISH])
  }
})

it('leaves a ?? on its own alone, and a ?. on its own', async () => {
  const right = [
    "export const x = a ?? ''\n",
    'export const x = form?.day\n',
    "export const x = { day: form?.day, name: a ?? '' }\n",
    "export const x = [form?.day, a ?? '']\n",
    "export const x = String(form?.day, a ?? '')\n",
    "export const x = { day: a ?? '', name: b ?? '' }\n",
    "export const x = [a, b].map((one) => one ?? '') ?? []\n",
    "export const X = () => <p title={a ?? ''}>{form?.day}</p>\n",
  ]

  for (const code of right) {
    const broken = await nullishBroken(VIEW, WITH_FORM + code)

    expect(broken, code).toEqual([])
  }
})

it('rejects a ??= next to a ?. or to a ??, and leaves one on its own alone', async () => {
  const inFunction = (statement: string) =>
    `${WITH_FORM}export function read(x: string | null, days: Record<string, string | null>) {\n  ${statement}\n  return x\n}\n`
  const wrong = [
    'x ??= form?.day',
    'x ??= String(form?.day)',
    'x ??= a ?? b',
    'x ??= (a ?? b)!.trim()',
    "days[form?.day as string] ??= ''",
    "days[a ?? ''] ??= ''",
    '(x ??= a)?.trim()',
    "x = (x ??= a) ?? ''",
    'x ??= days.day ??= a',
  ]
  for (const statement of wrong) {
    const broken = await nullishBroken(VIEW, inFunction(statement))

    expect(broken, statement).toEqual([NULLISH])
  }
  const right = [
    "x ??= ''",
    'x ??= a',
    'x ??= dayOf({ day: form!.day })',
    'x ||= String(form?.day)',
    'x = String(form?.day)',
  ]
  for (const statement of right) {
    const broken = await nullishBroken(VIEW, inFunction(statement))

    expect(broken, statement).toEqual([])
  }
})

it('tells the parts of an expression apart in a ?.[ ], a new, a default value and an assignment', async () => {
  const wrong = [
    "export const x = form?.['day'] ?? ''\n",
    "export const x = form?.[a ?? '']\n",
    "export const x = new Date(form?.day ?? '')\n",
    'export const x = new (form?.read ?? Date)()\n',
    "export const x = new (form?.read as never)(a ?? '')\n",
    "export const x = (day = form?.day ?? '') => day\n",
    "export const { x = form?.day ?? '' } = {}\n",
    "export let x = ''\nx = form?.day ?? ''\n",
  ]
  for (const code of wrong) {
    const broken = await nullishBroken(VIEW, WITH_FORM + code)

    expect(broken, code).toEqual([NULLISH])
  }
  const right = [
    "export const x = form?.['day']\n",
    "export const x = new Map(form?.day, a ?? '')\n",
    "export const x = (day = form?.day, name = a ?? '') => [day, name]\n",
    "export const x = ({ [String(form?.day)]: day = a ?? '' }) => day\n",
    "const days: Record<string, string> = {}\ndays[String(form?.day)] = a ?? ''\nexport { days }\n",
  ]
  for (const code of right) {
    const broken = await nullishBroken(VIEW, WITH_FORM + code)

    expect(broken, code).toEqual([])
  }
})

it('says in the message of a tangled ?? where the rule is written', async () => {
  const [nextToChain] = await messagesOf(
    VIEW,
    `${WITH_FORM}export const x = form?.day ?? ''\n`,
    NULLISH,
  )
  const [chained] = await messagesOf(
    VIEW,
    `${WITH_FORM}export const x = a ?? b ?? ''\n`,
    NULLISH,
  )

  expect(nextToChain).toContain(
    'docs/agents/web/conditionals.md, «Los `?.` y los `??`»',
  )
  expect(chained).toContain(
    'docs/agents/web/conditionals.md, «Los `?.` y los `??`»',
  )
})

it('does not let a comment turn off the rule of the screen properties nor the one of the ??', async () => {
  const screen = 'src/features/gig-sheet/day/DayScreen.tsx'
  const code = (comment: string) =>
    `${comment}\nexport const DayScreen = ({ a }: { a: string | null }) => <Day name={a ?? ''} />\n`

  for (const rule of [NULLISH, 'backline/screen-property-does-not-decide']) {
    const disabled = await rulesBroken(
      screen,
      code(`// eslint-disable-next-line ${rule} -- a reason`),
    )
    const configured = await rulesBroken(
      screen,
      code(`/* eslint ${rule}: "off" -- a reason */`),
    )

    expect(disabled, rule).toContain(
      '@eslint-community/eslint-comments/no-restricted-disable',
    )
    expect(configured, rule).toContain(
      '@eslint-community/eslint-comments/no-use',
    )
  }
})

// The rule of the `&&` needs the types: it is checked with the web's own
// configuration, in a file that exists only while the test runs.
it('rejects an && that paints with a left side that is not a boolean, and lets a boolean through', async () => {
  const folder = join(import.meta.dirname, 'src/features/lint-probe')
  const file = join(folder, 'views/Probe.tsx')
  const typed = new ESLint({ cwd: import.meta.dirname })
  const header =
    'export function Probe({ items, name }: { items: string[]; name: string }) {\n  const hasItems = items.length > 0\n'
  const paint = async (body: string): Promise<string[]> => {
    writeFileSync(file, `${header}  ${body}\n}\n`)
    const [linted] = await typed.lintFiles([file])
    return (linted?.messages ?? [])
      .map(({ ruleId }) => ruleId ?? 'parsing')
      .filter((rule) => rule === 'backline/jsx-and-needs-boolean')
  }
  mkdirSync(join(folder, 'views'), { recursive: true })
  try {
    const wrong = [
      'return <p>{items.length && <b />}</p>',
      'return <p>{name && <b />}</p>',
      'return <p>{items[0] && <b />}</p>',
      'return <ul>{items.map((item) => item.length && <li />)}</ul>',
      'return items.length && <p />',
      'const painted = name && <b />\n  return <p>{painted}</p>',
    ]
    for (const body of wrong)
      expect(await paint(body), body).toEqual([
        'backline/jsx-and-needs-boolean',
      ])

    const right = [
      'return <p>{hasItems && <b />}</p>',
      'return <p>{items.length > 0 && <b />}</p>',
      'return <p>{!name && <b />}</p>',
      'return <ul>{items.map((item) => item.length > 0 && <li />)}</ul>',
      'return hasItems && <p />',
    ]
    for (const body of right) expect(await paint(body), body).toEqual([])
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)
