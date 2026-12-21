import { expect, it } from 'vitest'
import {
  dayOf,
  emptyForm,
  hasProblems,
  hourAndMinute,
  problemsOf,
} from './gig-sheet-form'

it.each([
  {
    name: 'nothing is written',
    change: {},
    expected: { gigDate: true, venue: true, city: true, firstBand: true },
  },
  {
    name: 'only blanks are written',
    change: {
      gigDate: '2030-02-01',
      venue: '   ',
      city: '  ',
      bands: ['  ', 'Band B'],
    },
    expected: { gigDate: false, venue: true, city: true, firstBand: true },
  },
  {
    name: 'the required are written and the second band is not',
    change: {
      gigDate: '2030-02-01',
      venue: 'Venue A',
      city: 'City A',
      bands: ['Band A', ''],
    },
    expected: { gigDate: false, venue: false, city: false, firstBand: false },
  },
])('finds the problems when $name', ({ change, expected }) => {
  const problems = problemsOf({ ...emptyForm(), ...change })

  expect(problems).toEqual(expected)
})

it('says there are no problems when none is found', () => {
  expect(
    hasProblems({
      gigDate: false,
      venue: false,
      city: false,
      firstBand: false,
    }),
  ).toBe(false)
})

it('reads the day as the one of the local clock', () => {
  const day = dayOf('2030-02-01')

  expect([day.getFullYear(), day.getMonth(), day.getDate()]).toEqual([
    2030, 1, 1,
  ])
})

it('writes a time without its seconds', () => {
  expect(hourAndMinute('21:30:00')).toBe('21:30')
})

it('arrives with nothing written in any field and two bands', () => {
  expect(emptyForm()).toEqual({
    gigDate: '',
    venue: '',
    city: '',
    address: '',
    contactName: '',
    contactPhone: '',
    soundcheckTime: '',
    gigTime: '',
    endTime: '',
    bands: ['', ''],
  })
})

it('takes a day of only blanks as not written', () => {
  expect(problemsOf({ ...emptyForm(), gigDate: '  ' }).gigDate).toBe(true)
})

it('takes a city of only blanks as not written', () => {
  expect(problemsOf({ ...emptyForm(), city: '  ' }).city).toBe(true)
})

it('takes a missing first band as a problem', () => {
  expect(problemsOf({ ...emptyForm(), bands: [] }).firstBand).toBe(true)
})

it.each([
  {
    name: 'the day',
    problems: { gigDate: true, venue: false, city: false, firstBand: false },
  },
  {
    name: 'the venue',
    problems: { gigDate: false, venue: true, city: false, firstBand: false },
  },
  {
    name: 'the city',
    problems: { gigDate: false, venue: false, city: true, firstBand: false },
  },
  {
    name: 'the first band',
    problems: { gigDate: false, venue: false, city: false, firstBand: true },
  },
])('says there are problems when only $name is wrong', ({ problems }) => {
  expect(hasProblems(problems)).toBe(true)
})
