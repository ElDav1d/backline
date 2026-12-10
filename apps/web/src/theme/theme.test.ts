// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { applyTheme } from './theme.ts'

it('forces a theme by hand', () => {
  const root = document.createElement('html')

  applyTheme(root, 'dark')
  expect(root.dataset.theme).toBe('dark')

  applyTheme(root, 'light')
  expect(root.dataset.theme).toBe('light')
})

it('goes back to the device preference', () => {
  const root = document.createElement('html')
  applyTheme(root, 'dark')

  applyTheme(root, 'system')

  expect(root.dataset.theme).toBeUndefined()
})
