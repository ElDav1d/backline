import { expect, it } from 'vitest'
import { loadListOf } from './load-list'

type Provider = 'band' | 'venue' | null

function piece(
  id: number,
  providedBy: Provider,
  band: number | null,
  decisions: { band: number; decision: string }[] = [],
) {
  return { id, provided_by: providedBy, band, decisions }
}

const ids = (loaded: { piece: { id: number } }[]) =>
  loaded.map(({ piece: { id } }) => id)

it('loads what the band provides and what it brings of its own', () => {
  const list = loadListOf(
    [
      piece(1, 'band', 1),
      piece(2, null, null, [{ band: 1, decision: 'brings_own' }]),
    ],
    1,
  )

  expect(list.carry).toEqual([
    { piece: piece(1, 'band', 1), way: { kind: 'provide' } },
    {
      piece: piece(2, null, null, [{ band: 1, decision: 'brings_own' }]),
      way: { kind: 'bring-own' },
    },
  ])
  expect(list.dontCarry).toEqual([])
})

it('does not load what the venue or another band provides', () => {
  const list = loadListOf([piece(1, 'venue', null), piece(2, 'band', 2)], 1)

  expect(list.carry).toEqual([])
  expect(list.dontCarry.map(({ way }) => way)).toEqual([
    { kind: 'venue' },
    { kind: 'other-band', band: 2 },
  ])
})

it('does not take a piece of the venue for one the band provides', () => {
  const list = loadListOf([piece(1, 'venue', 1)], 1)

  expect(ids(list.carry)).toEqual([])
  expect(list.dontCarry.map(({ way }) => way)).toEqual([{ kind: 'venue' }])
})

it('does not take a piece that nobody provides for one of another band', () => {
  const list = loadListOf([piece(1, null, 2)], 1)

  expect(ids(list.carry)).toEqual([])
  expect(ids(list.dontCarry)).toEqual([])
})

it('does not load a piece the band accepts to share', () => {
  const list = loadListOf(
    [piece(1, null, null, [{ band: 1, decision: 'accepts_shared' }])],
    1,
  )

  expect(ids(list.carry)).toEqual([])
  expect(ids(list.dontCarry)).toEqual([])
})

it('does not load a piece that another band brings of its own', () => {
  const list = loadListOf(
    [piece(1, null, null, [{ band: 2, decision: 'brings_own' }])],
    1,
  )

  expect(ids(list.carry)).toEqual([])
})

it('counts the pieces that nobody provides and no band brings', () => {
  const list = loadListOf(
    [
      piece(1, null, null),
      piece(2, null, null, [{ band: 1, decision: 'accepts_shared' }]),
      piece(3, null, null, [{ band: 2, decision: 'brings_own' }]),
      piece(4, 'venue', null),
      piece(5, null, null, [{ band: 2, decision: 'accepts_shared' }]),
    ],
    1,
  )

  expect(list.uncovered).toBe(3)
})
