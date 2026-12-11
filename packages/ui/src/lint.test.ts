import { ESLint } from 'eslint'
import { join } from 'node:path'
import tseslint from 'typescript-eslint'
import { expect, it } from 'vitest'

// The package's own lint configuration, without the rules that need the
// types: the files below exist only in these tests.
const eslint = new ESLint({
  cwd: join(import.meta.dirname, '..'),
  overrideConfig: tseslint.configs.disableTypeChecked,
})

async function rulesBroken(path: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: path })
  return (result?.messages ?? []).map(({ ruleId }) => ruleId ?? 'parsing')
}

it('rejects a component that calls the network on its own', async () => {
  const broken = await rulesBroken(
    'src/button/Button.tsx',
    "export function Button() {\n  void fetch('/api/health')\n  return null\n}\n",
  )

  expect(broken).toEqual(['no-restricted-globals'])
})

it('rejects a utils file and a helpers folder', async () => {
  const code = 'export const half = (value: number) => value / 2\n'

  const inUtils = await rulesBroken('src/button/utils.ts', code)
  const inHelpers = await rulesBroken('src/helpers/size.ts', code)

  expect(inUtils).toEqual(['no-restricted-syntax'])
  expect(inHelpers).toEqual(['no-restricted-syntax'])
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
