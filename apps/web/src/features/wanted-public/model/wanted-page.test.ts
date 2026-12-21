import { expect, it } from 'vitest'
import {
  cardOf,
  fittedSize,
  isClosedReason,
  pageOf,
  type Found,
} from './wanted-page'

const open: Found = {
  kind: 'open',
  wanted: {
    id: 7,
    piece: 'Pantalla de bajo',
    gig_date: '2026-12-19',
    city: 'Vitoria-Gasteiz',
    deadline: '2026-12-12T22:59:00Z',
  },
}

it('admits replies until the instant before its deadline', () => {
  expect(pageOf(open, new Date('2026-12-12T22:58:59Z')).closed).toBeNull()
  expect(pageOf(open, new Date('2026-12-12T22:59:00Z')).closed).toBe(
    'closed-expired',
  )
})

it('says the day of the deadline at the venue, not in UTC', () => {
  const late: Found = {
    kind: 'open',
    wanted: { ...open.wanted, deadline: '2026-12-12T23:30:00Z' },
  }

  expect(pageOf(late, new Date('2026-12-10T12:00:00Z')).open?.deadline).toBe(
    'El domingo 13 de diciembre',
  )
})

it('has no card past its deadline', () => {
  expect(cardOf(open, new Date('2026-12-10T12:00:00Z'))?.day).toBe(
    'Sábado 19 de diciembre',
  )
  expect(cardOf(open, new Date('2026-12-12T22:59:00Z'))).toBeNull()
})

it('brings a text of the card down until it fits across', () => {
  expect(fittedSize(120, 8)).toBe(120)
  expect(fittedSize(120, 8.8)).toBe(120)
  expect(fittedSize(120, 11)).toBe(96)
})

it('says the day of the deadline at the venue, whatever the clock of the device says', () => {
  const late: Found = {
    kind: 'open',
    wanted: { ...open.wanted, deadline: '2026-12-12T23:30:00Z' },
  }
  const before = process.env.TZ
  process.env.TZ = 'America/New_York'
  try {
    expect(pageOf(late, new Date('2026-12-10T12:00:00Z')).open?.deadline).toBe(
      'El domingo 13 de diciembre',
    )
  } finally {
    process.env.TZ = before
  }
})

it.each([
  { code: 'wanted_closed_by_deal', is: true },
  { code: 'wanted_expired', is: true },
  { code: 'wanted_closed_by_organizer', is: true },
  { code: 'wanted_unknown', is: false },
  { code: 404, is: false },
  { code: undefined, is: false },
])('says if $code is the reason a wanted is closed: $is', ({ code, is }) => {
  expect(isClosedReason(code)).toBe(is)
})
