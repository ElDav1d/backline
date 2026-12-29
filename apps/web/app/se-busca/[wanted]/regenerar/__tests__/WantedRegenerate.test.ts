// @vitest-environment node

import { cache } from './setupTests'
import { expect, it } from 'vitest'
import {
  askToRegenerate,
  withThePageAskedIn,
  withThePageFailing,
  withTheStepsNotedIn,
} from './helpers'

it('expires what was saved of the wanted and of the boards, and answers that there is no content', async () => {
  const response = await askToRegenerate('7')

  expect(response.status).toBe(204)
  expect(cache.revalidateTag.mock.calls).toEqual([
    ['wanted-page-7', { expire: 0 }],
    ['boards', { expire: 0 }],
  ])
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

  expect(order).toEqual(['expired', 'expired', 'asked'])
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
