import { expect, it } from 'vitest'
import {
  changes,
  declaredAs,
  isSameDay,
  piecesToAnswer,
  saidBy,
} from './choices'

const own = { id: 1, provided_by: 'band', band: 1, decisions: [] } as const
const venue = {
  id: 2,
  provided_by: 'venue',
  band: null,
  decisions: [],
} as const
const other = { id: 3, provided_by: 'band', band: 2, decisions: [] } as const
const saidAccepts = {
  id: 4,
  provided_by: null,
  band: null,
  decisions: [
    {
      band: 1,
      decision: 'accepts_shared',
      declared_by: 'Ana',
      declared_role: 'drums',
      declared_at: '2026-12-12T10:00:00Z',
    },
  ],
} as const

it('leaves out the pieces the band provides itself', () => {
  const pieces = piecesToAnswer([own, venue, other], 1)

  expect(pieces.map(({ id }) => id)).toEqual([2, 3])
})

it('finds what the band said, and not what another band said', () => {
  expect(saidBy(saidAccepts, 1)?.declared_by).toBe('Ana')
  expect(saidBy(saidAccepts, 2)).toBeUndefined()
})

it('sends only the answers that are not what the sheet already says', () => {
  const sent = changes([saidAccepts, venue], 1, {
    4: 'accepts_shared',
    2: 'brings_own',
  })

  expect(sent).toEqual([{ piece: 2, choice: 'brings_own' }])
})

it('sends a changed mind', () => {
  const sent = changes([saidAccepts], 1, { 4: 'brings_own' })

  expect(sent).toEqual([{ piece: 4, choice: 'brings_own' }])
})

it('sends nothing for a piece that has no answer', () => {
  expect(changes([venue], 1, {})).toEqual([])
})

it('tells the same day from another one', () => {
  const today = new Date(2026, 11, 18, 9, 0)

  expect(isSameDay(new Date(2026, 11, 18, 23, 0), today)).toBe(true)
  expect(isSameDay(new Date(2026, 11, 17, 23, 0), today)).toBe(false)
})

it('says who said it with the role when there is one', () => {
  expect(declaredAs({ declared_by: 'Ana', declared_role: 'drums' })).toBe(
    'Ana, drums',
  )
  expect(declaredAs({ declared_by: 'Ana', declared_role: null })).toBe('Ana')
})

it('leaves out only a piece that a band provides, not one of the venue', () => {
  const venueOfBand = { ...venue, band: 1 }

  expect(piecesToAnswer([venueOfBand], 1)).toEqual([venueOfBand])
})

it.each([
  { name: 'the year', other: new Date(2025, 11, 18, 9, 0) },
  { name: 'the month', other: new Date(2026, 10, 18, 9, 0) },
  { name: 'the day', other: new Date(2026, 11, 19, 9, 0) },
])('does not take for the same day one that differs in $name', ({ other }) => {
  expect(isSameDay(other, new Date(2026, 11, 18, 9, 0))).toBe(false)
})
