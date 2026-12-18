import { expect, it } from 'vitest'
import { countUncovered, statusOf } from './pieces'

it.each([
  { provided: false, someoneBringsOwn: false, status: 'uncovered' },
  { provided: true, someoneBringsOwn: false, status: 'covered' },
  { provided: false, someoneBringsOwn: true, status: 'travels' },
  { provided: true, someoneBringsOwn: true, status: 'covered' },
])(
  'is $status when provided is $provided and a band bringing its own is $someoneBringsOwn',
  ({ provided, someoneBringsOwn, status }) => {
    expect(statusOf({ provided, someoneBringsOwn })).toBe(status)
  },
)

it('counts only the uncovered ones', () => {
  const count = countUncovered(['uncovered', 'covered', 'travels', 'uncovered'])

  expect(count).toBe(2)
})
