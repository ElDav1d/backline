import { expect, it } from 'vitest'

it.skip('runs on the pinned Node line', () => {
  expect(process.versions.node.split('.')[0]).toBe('24')
})
