// @vitest-environment node

import './setupTests'
import { expect, it } from 'vitest'
import { askForTheStatus, withNoWanted, withTheWantedClosed } from './helpers'
import { today } from './mocks'

it('says the wanted admits replies while it is open', async () => {
  const response = await askForTheStatus('7', today)

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ admits_replies: true })
})

it('says the wanted admits no replies when a deal closed it', async () => {
  withTheWantedClosed('wanted_closed_by_deal')

  const response = await askForTheStatus('7', today)

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ admits_replies: false })
})

it('says the wanted admits no replies when the organizer withdrew it', async () => {
  withTheWantedClosed('wanted_closed_by_organizer')

  const response = await askForTheStatus('7', today)

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ admits_replies: false })
})

it('says the wanted admits no replies once the deadline has passed', async () => {
  const afterTheDeadline = new Date('2026-12-13T09:00:00Z')

  const response = await askForTheStatus('7', afterTheDeadline)

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ admits_replies: false })
})

it('says the wanted admits replies until the very last moment of the deadline', async () => {
  const lastMoment = new Date('2026-12-12T22:58:59.999Z')

  const response = await askForTheStatus('7', lastMoment)

  expect(await response.json()).toEqual({ admits_replies: true })
})

it('gives no status when there is no such wanted', async () => {
  withNoWanted()

  const response = await askForTheStatus('7', today)

  expect(response.status).toBe(404)
})
