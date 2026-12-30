// @vitest-environment node

import { cache } from './setupTests'
import { expect, it } from 'vitest'
import {
  askToRegenerate,
  endTheAnswer,
  tagsOfTheExpiredBoards,
  tagsOfTheSaved,
  withOnlyTheBoardOfValencia,
  withTheBoardAnswering,
  withTheBoardAskedIn,
  withThePageAskedIn,
  withThePageFailing,
  withTheStepsNotedIn,
} from './helpers'

it('expires what was saved of the wanted and answers that there is no content', async () => {
  const response = await askToRegenerate('7')

  expect(response.status).toBe(204)
  expect(cache.revalidateTag).toHaveBeenCalledExactlyOnceWith('wanted-page-7', {
    expire: 0,
  })
})

it('expires the board of its city, and no other one', async () => {
  const response = await askToRegenerate('7', '?ciudad=City%20A')

  expect(response.status).toBe(204)
  expect(cache.revalidateTag.mock.calls).toEqual([
    ['wanted-page-7', { expire: 0 }],
    ['board-city-a', { expire: 0 }],
  ])
})

it('saves the board again only once the answer has ended', async () => {
  const asked: string[] = []
  withTheBoardAskedIn(asked)

  await askToRegenerate('7', '?ciudad=City%20A')
  const before = [...asked]
  await endTheAnswer()

  expect(before).toEqual(['City A'])
  expect(asked).toEqual(['City A', 'city-a'])
})

// The route reads the board twice, as the page of the board does: with the city
// as it is written, and with its key. Both copies have to go when it expires.
it('expires the board with the very tag it is saved with, however the city is written', async () => {
  withOnlyTheBoardOfValencia()

  await askToRegenerate('7', '?ciudad=VAL%C3%88NCIA')
  await endTheAnswer()

  const expired = tagsOfTheExpiredBoards()
  expect(expired).toHaveLength(1)
  expect(tagsOfTheSaved()).toEqual([...expired, ...expired])
})

it('expires no board for a city that has none', async () => {
  withTheBoardAnswering(404)

  const response = await askToRegenerate('7', '?ciudad=---')

  expect(response.status).toBe(204)
  expect(cache.revalidateTag).toHaveBeenCalledExactlyOnceWith('wanted-page-7', {
    expire: 0,
  })
})

it('answers a bad gateway when the board cannot be read, with the wanted expired', async () => {
  withTheBoardAnswering(500)

  const response = await askToRegenerate('7', '?ciudad=City%20A')

  expect(response.status).toBe(502)
  expect(cache.revalidateTag).toHaveBeenCalledExactlyOnceWith('wanted-page-7', {
    expire: 0,
  })
})

it('asks for the page again, so that it is saved before anyone else asks', async () => {
  const asked: string[] = []
  withThePageAskedIn(asked)

  await askToRegenerate('7')

  expect(asked).toEqual(['7'])
})

it('expires what was saved before it asks for the page, not after', async () => {
  const order: string[] = []
  withTheStepsNotedIn(order)

  await askToRegenerate('7')

  expect(order).toEqual(['expired', 'asked'])
})

it('answers a bad gateway when the page cannot be generated', async () => {
  withThePageFailing()

  const response = await askToRegenerate('7')

  expect(response.status).toBe(502)
})

it.each(['0', '-1', '07', '7a', 'siete', '1.5', '1000000000000000000000'])(
  'does nothing for the address %s, which is no wanted',
  async (wanted) => {
    const asked: string[] = []
    withThePageAskedIn(asked)

    const response = await askToRegenerate(wanted)

    expect(response.status).toBe(404)
    expect(cache.revalidateTag).not.toHaveBeenCalled()
    expect(asked).toEqual([])
  },
)
