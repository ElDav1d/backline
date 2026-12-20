import { expect, it } from 'vitest'
import {
  deadlineOf,
  emptyWantedForm,
  hasWantedProblems,
  todayOf,
  wantedProblemsOf,
} from './wanted-form'

const TODAY = '2030-01-10'
const GIG = '2030-02-01'

it('asks for the deadline and the plan B, and for nothing else yet', () => {
  const problems = wantedProblemsOf(emptyWantedForm(), TODAY, GIG)

  expect(problems).toEqual({
    deadline: 'missing',
    planB: true,
    who: false,
    playedWith: false,
  })
})

it.each([
  { deadline: '2030-01-09', problem: 'out-of-range' },
  { deadline: '2030-01-10', problem: null },
  { deadline: '2030-02-01', problem: null },
  { deadline: '2030-02-02', problem: 'out-of-range' },
])('says $problem of a deadline on $deadline', ({ deadline, problem }) => {
  const problems = wantedProblemsOf(
    { ...emptyWantedForm(), deadline },
    TODAY,
    GIG,
  )

  expect(problems.deadline).toBe(problem)
})

it('asks for who provides the piece under the first option, and for what plays under the other', () => {
  const provides = wantedProblemsOf(
    { ...emptyWantedForm(), deadline: TODAY, planB: 'provides' },
    TODAY,
    GIG,
  )
  const other = wantedProblemsOf(
    { ...emptyWantedForm(), deadline: TODAY, planB: 'other', playedWith: '  ' },
    TODAY,
    GIG,
  )

  expect(provides).toMatchObject({ planB: false, who: true, playedWith: false })
  expect(other).toMatchObject({ planB: false, who: false, playedWith: true })
  expect(hasWantedProblems(provides)).toBe(true)
  expect(hasWantedProblems(other)).toBe(true)
})

it('has no problems with everything said', () => {
  const problems = wantedProblemsOf(
    { deadline: TODAY, planB: 'provides', who: 'venue', playedWith: '' },
    TODAY,
    GIG,
  )

  expect(hasWantedProblems(problems)).toBe(false)
})

it('writes today as the day at the venue, whatever the clock of the device', () => {
  expect(todayOf(new Date('2030-01-05T23:30:00Z'))).toBe('2030-01-06')
  expect(todayOf(new Date('2030-01-05T22:30:00Z'))).toBe('2030-01-05')
})

it.each([
  { day: '2030-01-20', deadline: '2030-01-20T22:59:00.000Z' },
  { day: '2030-07-20', deadline: '2030-07-20T21:59:00.000Z' },
  { day: '2030-03-31', deadline: '2030-03-31T21:59:00.000Z' },
  { day: '2030-10-27', deadline: '2030-10-27T22:59:00.000Z' },
])(
  'puts the deadline on $day at the end of that day at the venue',
  ({ day, deadline }) => {
    expect(deadlineOf(day)).toBe(deadline)
  },
)
