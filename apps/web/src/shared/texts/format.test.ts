import { expect, it } from 'vitest'
import { formatDate, formatTime, pluralCategory } from './format'

it('writes a date in Spanish', () => {
  expect(formatDate(new Date(2026, 11, 31), 'es')).toBe(
    '31 de diciembre de 2026',
  )
})

it('writes a time in Spanish', () => {
  expect(formatTime(new Date(2026, 11, 31, 21, 30), 'es')).toBe('21:30')
})

it('tells the singular from the plural in Spanish', () => {
  expect(pluralCategory(1, 'es')).toBe('one')
  expect(pluralCategory(2, 'es')).toBe('other')
})
