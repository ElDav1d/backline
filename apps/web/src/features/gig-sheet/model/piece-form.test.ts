import { expect, it } from 'vitest'
import { emptyPieceForm, nameIsMissing, whoOf } from './piece-form'

it.each([
  { name: '', missing: true },
  { name: '   ', missing: true },
  { name: 'Bass cabinet', missing: false },
])(
  'says the name is missing: $missing, when it is "$name"',
  ({ name, missing }) => {
    const form = { ...emptyPieceForm(), name }

    expect(nameIsMissing(form)).toBe(missing)
  },
)

it.each([
  { selected: '', who: { kind: 'nobody' } },
  { selected: 'venue', who: { kind: 'venue' } },
  { selected: 'band:7', who: { kind: 'band', band: 7 } },
])('reads who provides from "$selected"', ({ selected, who }) => {
  expect(whoOf(selected)).toEqual(who)
})
