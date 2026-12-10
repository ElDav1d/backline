import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

it('paints the page with a semantic token that the ui package defines', () => {
  const global = read('./global.css')
  const tokens = read('../../../../packages/ui/src/tokens/tokens.css')

  expect(global).toMatch(/@import ['"]ui\/tokens\.css['"];/)
  expect(global).toMatch(/background:\s*var\(--color-surface\)/)
  expect(tokens).toContain('--color-surface:')
})
