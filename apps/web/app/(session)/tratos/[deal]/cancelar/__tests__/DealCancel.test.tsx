import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickCancel, clickTryAgain } from './helpers'
import { cancelledMock, dealMock, organizerDealMock } from './mocks'

const failedText = 'No se ha podido cancelar el trato. Vuelve a intentarlo.'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// Cancels the deal, and counts how many times it was asked to.
function withCancelling() {
  const cancelled: string[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/cancellation`, ({ params }) => {
      cancelled.push(String(params.deal))
      return HttpResponse.json(cancelledMock)
    }),
  )
  return cancelled
}

function withCancellingUnanswered() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/cancellation`, async () => {
      await delay('infinite')
      return HttpResponse.json(cancelledMock)
    }),
  )
}

function withCancellingFailing() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/cancellation`, () =>
      HttpResponse.json({ code: 'internal_server_error' }, { status: 500 }),
    ),
  )
}

// The deal is cancelled, but its answer does not arrive.
function withTheAnswerOfCancellingLost() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/cancellation`, () => {
      withDeal(cancelledMock)
      return HttpResponse.error()
    }),
  )
}

function withTheDealFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () => {
      if (!failing) return HttpResponse.json(dealMock)
      failing = false
      return HttpResponse.json({ code: 'not_found' }, { status: 404 })
    }),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('asks whether to cancel the deal, with the focus on the question', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: '¿Cancelas el trato?',
  })

  expect(title).toHaveFocus()
})

it('tells whoever rents the piece what happens, and that it cannot be undone', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Le avisaremos a Organizer A, que organiza, y ya no tendrás que llevar tu pantalla de bajo. Queda escrito que lo cancelaste tú y cuándo.',
  )

  expect(said).toBeVisible()
  const warning = screen.getByText('No se puede deshacer.')
  expect(warning).toBeVisible()
})

it('tells whoever organizes that the plan B enters', async () => {
  withDeal(organizerDealMock)
  render(<Page />)

  const said = await screen.findByText(
    'Le avisaremos a Supplier A, que alquila, y entra el plan B: se toca con la pantalla que hay en la sala. Queda escrito que lo cancelaste tú y cuándo.',
  )

  expect(said).toBeVisible()
})

it('names no plan B of a wanted that was published without one', async () => {
  withDeal({ ...organizerDealMock, plan_b: null })
  render(<Page />)

  const said = await screen.findByText(
    'Le avisaremos a Supplier A, que alquila, y entra el plan B. Queda escrito que lo cancelaste tú y cuándo.',
  )

  expect(said).toBeVisible()
})

it('goes back to the deal without cancelling it', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })

  expect(back).toHaveAttribute('href', '/tratos/1')
})

it('cancels the deal and goes back to it', async () => {
  const cancelled = withCancelling()
  render(<Page />)

  await clickCancel()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/tratos/1')
  })
  expect(cancelled).toEqual(['1'])
})

it('says it is cancelling while it waits', async () => {
  withCancellingUnanswered()
  render(<Page />)

  await clickCancel()

  const waiting = await screen.findByRole('button', { name: 'Cancelando…' })
  expect(waiting).toBeVisible()
})

it('says it could not cancel when it fails, and lets try again', async () => {
  withCancellingFailing()
  render(<Page />)

  await clickCancel()

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent(failedText)
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
  const cancel = screen.getByRole('button', { name: 'Cancelar el trato' })
  expect(cancel).toBeEnabled()
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('goes back to the deal when it was cancelled but the answer got lost', async () => {
  withTheAnswerOfCancellingLost()
  render(<Page />)

  await clickCancel()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/tratos/1')
  })
})

it('goes back to the deal when it cannot be cancelled any more', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/tratos/1')
  })
  const cancel = screen.queryByRole('button', { name: 'Cancelar el trato' })
  expect(cancel).not.toBeInTheDocument()
})

it('says the deal could not be opened, and opens it when asked again', async () => {
  withTheDealFailingOnce()
  render(<Page />)
  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeVisible()

  await clickTryAgain()

  const cancel = await screen.findByRole('button', {
    name: 'Cancelar el trato',
  })
  expect(cancel).toBeVisible()
})
