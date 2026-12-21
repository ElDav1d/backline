import { expect, it } from 'vitest'
import { admitsReplies, countUncovered, statusOf } from './pieces'

it.each([
  {
    provided: false,
    someoneBringsOwn: false,
    asked: false,
    unanswered: false,
    status: 'uncovered',
  },
  {
    provided: true,
    someoneBringsOwn: false,
    asked: false,
    unanswered: false,
    status: 'covered',
  },
  {
    provided: false,
    someoneBringsOwn: true,
    asked: false,
    unanswered: false,
    status: 'travels',
  },
  {
    provided: true,
    someoneBringsOwn: true,
    asked: false,
    unanswered: false,
    status: 'covered',
  },
  {
    provided: false,
    someoneBringsOwn: false,
    asked: true,
    unanswered: false,
    status: 'wanted',
  },
  {
    provided: false,
    someoneBringsOwn: true,
    asked: true,
    unanswered: false,
    status: 'wanted',
  },
  {
    provided: true,
    someoneBringsOwn: false,
    asked: true,
    unanswered: false,
    status: 'covered',
  },
  {
    provided: false,
    someoneBringsOwn: false,
    asked: false,
    unanswered: true,
    status: 'unanswered',
  },
])(
  'is $status when provided is $provided, a band bringing its own is $someoneBringsOwn and asked is $asked',
  ({ provided, someoneBringsOwn, asked, unanswered, status }) => {
    expect(statusOf({ provided, someoneBringsOwn, asked, unanswered })).toBe(
      status,
    )
  },
)

it('counts the uncovered ones and the ones that are asked for', () => {
  const count = countUncovered([
    'uncovered',
    'covered',
    'travels',
    'wanted',
    'unanswered',
    'uncovered',
  ])

  expect(count).toBe(4)
})

it.each([
  { state: 'open', admits: true },
  { state: 'replied', admits: true },
  { state: 'chosen', admits: true },
  { state: 'expired', admits: false },
  { state: 'closed', admits: false },
  { state: undefined, admits: false },
])('says that a wanted $state admits replies: $admits', ({ state, admits }) => {
  expect(admitsReplies(state)).toBe(admits)
})
