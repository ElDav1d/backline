import { expect, it } from 'vitest'
import {
  emptyPieceForm,
  NOBODY,
  nameIsMissing,
  selectedWho,
  whoOf,
} from './piece-form'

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

it('starts a piece with nothing written', () => {
  expect(emptyPieceForm()).toEqual({ name: '', specs: '' })
})

it.each([
  { providedBy: 'venue', band: null, selected: 'venue' },
  { providedBy: 'venue', band: 3, selected: 'venue' },
  { providedBy: 'band', band: 7, selected: 'band:7' },
  { providedBy: 'band', band: null, selected: '' },
  { providedBy: null, band: 7, selected: '' },
  { providedBy: null, band: null, selected: '' },
] as const)(
  'holds "$selected" in the selector when it is provided by $providedBy and band $band',
  ({ providedBy, band, selected }) => {
    expect(selectedWho(providedBy, band)).toBe(selected)
  },
)

it('holds nobody as nothing in the selector', () => {
  expect(NOBODY).toBe('')
})
