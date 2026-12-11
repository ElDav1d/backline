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

async function rulesBroken(path: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: path })
  return (result?.messages ?? []).map(({ ruleId }) => ruleId ?? 'parsing')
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

it('rejects a component that calls the network on its own', async () => {
  const broken = await rulesBroken(
    'src/features/gig-sheet/views/GigSheetView.tsx',
    "export function GigSheetView() {\n  void fetch('/api/gig-sheets')\n  return null\n}\n",
  )

  expect(broken).toEqual(['no-restricted-globals'])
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
    'src/features/deal/DealScreen.tsx',
    "import { stateOf } from '@/features/gig-sheet/model/gig-sheet'\nimport { GigSheetView } from '../gig-sheet/views/GigSheetView'\nexport { stateOf, GigSheetView }\n",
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
