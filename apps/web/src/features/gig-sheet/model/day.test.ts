import { expect, it } from 'vitest'
import { isDayBefore, mapLink, phoneInGroups, phoneLink } from './day'

it.each([
  { written: '600 111 222', link: 'tel:+34600111222' },
  { written: ' +34 600 111 222', link: 'tel:+34600111222' },
  { written: '0034 600111222', link: 'tel:+34600111222' },
  { written: '+44 20 7946 0958', link: 'tel:+442079460958' },
  { written: '0044 20 7946 0958', link: 'tel:+442079460958' },
])('links the number "$written" to $link', ({ written, link }) => {
  expect(phoneLink(written)).toBe(link)
})

it.each(['', '   ', 'no number', '00', ' 00 '])(
  'has no number to call in "%s"',
  (written) => {
    expect(phoneLink(written)).toBeNull()
  },
)

it.each([
  { written: '600111222', groups: '600 111 222' },
  { written: '+34600111222', groups: '+34 600 111 222' },
  { written: '0034 600111222', groups: '+34 600 111 222' },
  { written: '+44 20 7946 0958', groups: '+442 079 460 958' },
  { written: '0044 20 7946 0958', groups: '+442 079 460 958' },
  // Eleven digits that do not start with the code of Spain.
  { written: '+1 202 555 0123', groups: '+120 255 501 23' },
  // The code of Spain, but not a whole Spanish number.
  { written: '+34 12345', groups: '+341 234 5' },
])('reads "$written" as "$groups"', ({ written, groups }) => {
  expect(phoneInGroups(written)).toBe(groups)
})

it('gives back what is written, without the blanks around it, when there is no number', () => {
  expect(phoneInGroups('  call me ')).toBe('call me')
})

it('links an address to the map, written to travel in a link', () => {
  expect(mapLink('Calle Mayor 1, Madrid')).toBe(
    'https://www.google.com/maps/search/?api=1&query=Calle%20Mayor%201%2C%20Madrid',
  )
})

it.each([
  { name: 'the day before', day: new Date(2026, 11, 17, 23, 0), before: true },
  {
    name: 'the last day of the month before',
    day: new Date(2026, 10, 30, 23, 0),
    today: new Date(2026, 11, 1, 9, 0),
    before: true,
  },
  {
    name: 'the last day of the year before',
    day: new Date(2026, 11, 31, 23, 0),
    today: new Date(2027, 0, 1, 9, 0),
    before: true,
  },
  { name: 'the same day', day: new Date(2026, 11, 18, 9, 0), before: false },
  { name: 'the day after', day: new Date(2026, 11, 19, 9, 0), before: false },
  {
    name: 'the same day of another year',
    day: new Date(2025, 11, 17, 9, 0),
    before: false,
  },
  {
    name: 'the same day of another month',
    day: new Date(2026, 10, 17, 9, 0),
    before: false,
  },
  {
    name: 'another day of the same month',
    day: new Date(2026, 11, 16, 9, 0),
    before: false,
  },
  {
    name: 'the day of another year and month',
    day: new Date(2025, 10, 17, 9, 0),
    before: false,
  },
  {
    name: 'another day of another month',
    day: new Date(2026, 10, 16, 9, 0),
    before: false,
  },
])('says if $name is the day before today', ({ day, today, before }) => {
  expect(isDayBefore(day, today ?? new Date(2026, 11, 18, 9, 0))).toBe(before)
})
