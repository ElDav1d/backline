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

it('writes today as the day of the local clock', () => {
  expect(todayOf(new Date(2030, 0, 5, 23, 59))).toBe('2030-01-05')
})

it('puts the deadline at the end of the chosen day', () => {
  const deadline = new Date(deadlineOf('2030-01-20'))

  expect([
    deadline.getDate(),
    deadline.getHours(),
    deadline.getMinutes(),
  ]).toEqual([20, 23, 59])
})
