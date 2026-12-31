import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { chooseOutcome, clickMark } from './helpers'
import { afterGigMock, markedFailedMock, markedFulfilledMock } from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

function withMarkingFailing() {
  server.use(
    http.post(
      `${API_BASE}/deals/:deal/outcome`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

// Coming back to the tab is when the deal is read again.
function comeBackToTheTab() {
  window.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it('says it was fulfilled without a day when the day was not kept', async () => {
  withDeal({
    ...markedFulfilledMock,
    marked: { ...markedFulfilledMock.marked, marked_at: null },
  })
  render(<Page />)

  const sentence = await screen.findByText(
    'Marcaste que el cartel cumplió. Gente seria.',
  )
  expect(sentence).toBeInTheDocument()
})

it('says what failed without a day when the day was not kept', async () => {
  withDeal({
    ...markedFailedMock,
    marked: { ...markedFailedMock.marked, marked_at: null },
  })
  render(<Page />)

  const sentence = await screen.findByText(
    'Marcaste que el cartel falló: no te pagaron lo acordado.',
  )
  expect(sentence).toBeInTheDocument()
})

it('gives the focus to the sentence when marking failed and the deal says later it was marked', async () => {
  withDeal(afterGigMock)
  withMarkingFailing()
  render(<Page />)
  await chooseOutcome('Sí, cumplió')
  await clickMark()
  await screen.findByRole('alert')

  withDeal(markedFulfilledMock)
  comeBackToTheTab()

  const sentence = await screen.findByText(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  await waitFor(() => {
    expect(sentence).toHaveFocus()
  })
})
