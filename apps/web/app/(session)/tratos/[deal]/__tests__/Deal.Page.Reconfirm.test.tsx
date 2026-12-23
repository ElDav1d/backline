import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import { clickReconfirm } from './helpers'
import {
  pickupChangedMock,
  reconfirmedMock,
  toReconfirmAgainMock,
  toReconfirmMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// Reconfirming the times there are works: from then the deal is read
// reconfirmed. Others, the API refuses.
function withReconfirming() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, async ({ request }) => {
      const seen = await request.json()
      const asThereAre =
        JSON.stringify(seen) ===
        JSON.stringify({
          delivery_time: '17:00:00',
          pickup_time: '00:30:00',
        })
      if (!asThereAre) {
        return HttpResponse.json({ code: 'times_changed' }, { status: 409 })
      }
      withDeal(reconfirmedMock)
      return HttpResponse.json(reconfirmedMock)
    }),
  )
}

// Whoever organizes changed the time of delivery while the page was open: the
// API refuses the times seen, and the deal is read with the new one.
function withTheTimesChangedMeanwhile() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, () => {
      withDeal({ ...toReconfirmMock, delivery_time: '16:30:00' })
      return HttpResponse.json({ code: 'times_changed' }, { status: 409 })
    }),
  )
}

function withReconfirmingPending() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, async () => {
      await delay('infinite')
      return HttpResponse.json(reconfirmedMock)
    }),
  )
}

function withReconfirmingFailing() {
  server.use(
    http.post(
      `${API_BASE}/deals/:deal/reconfirmation`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(toReconfirmMock)
})

it('gives the time of delivery to reconfirm', async () => {
  render(<Page />)

  const delivery = await screen.findByText('Entregas a las')
  expect(delivery.nextElementSibling).toHaveTextContent('17:00')
})

it('says the deal is reconfirmed once reconfirmed', async () => {
  withReconfirming()
  render(<Page />)

  await clickReconfirm()

  const label = await screen.findByText('Reconfirmado')
  expect(label).toBeInTheDocument()
})

it('shows the new time when it changed before reconfirming', async () => {
  withTheTimesChangedMeanwhile()
  render(<Page />)

  await clickReconfirm()

  await screen.findByRole('alert')
  const delivery = await screen.findByText('Entregas a las')
  await waitFor(() => {
    expect(delivery.nextElementSibling).toHaveTextContent('16:30')
  })
})

it('waits while it reconfirms', async () => {
  withReconfirmingPending()
  render(<Page />)

  await clickReconfirm()

  const waiting = await screen.findByRole('button', { name: 'Reconfirmando…' })
  expect(waiting).toHaveAttribute('aria-disabled', 'true')
})

it('says it could not reconfirm when it fails', async () => {
  withReconfirmingFailing()
  render(<Page />)

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent(
    'No se ha podido reconfirmar. Vuelve a intentarlo.',
  )
})

it('moves the focus to the failure when it could not reconfirm', async () => {
  withReconfirmingFailing()
  render(<Page />)

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
})

it('lets reconfirm again after a failure', async () => {
  withReconfirmingFailing()
  render(<Page />)

  await clickReconfirm()

  await screen.findByRole('alert')
  const reconfirm = screen.getByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).not.toHaveAttribute('aria-disabled')
})

it('does not offer to reconfirm once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const reconfirm = screen.queryByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).not.toBeInTheDocument()
})

it('gives the times in the day once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const pickup = within(section).getByText('Recoges a las')
  expect(pickup.nextElementSibling).toHaveTextContent('0:30')
})

it('gives the times only in the day once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  await screen.findByRole('region', { name: 'Para el día' })
  const pickups = screen.getAllByText('Recoges a las')
  expect(pickups).toHaveLength(1)
})

it('says who changed the time of delivery after it was reconfirmed', async () => {
  withDeal(toReconfirmAgainMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Ana ha cambiado la hora de entrega. Reconfirma la nueva, o cancela el trato si no puedes.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the deal is not reconfirmed again after a change of time', async () => {
  withDeal(toReconfirmAgainMock)
  render(<Page />)

  const label = await screen.findByText('Sin reconfirmar')
  expect(label).toBeInTheDocument()
})

it('gives the new time of delivery after a change', async () => {
  withDeal(toReconfirmAgainMock)
  render(<Page />)

  const delivery = await screen.findByText('Entregas a las')
  expect(delivery.nextElementSibling).toHaveTextContent('16:30')
})

it('says nothing it was not told when the time of pickup changed', async () => {
  withDeal(pickupChangedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const delivery = screen.queryByText(/ha cambiado la hora de entrega/)
  expect(delivery).not.toBeInTheDocument()
})

it('offers to reconfirm the new time after a change', async () => {
  withDeal(toReconfirmAgainMock)
  render(<Page />)

  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).toBeInTheDocument()
})

it('names no deadline after a change of time', async () => {
  withDeal(toReconfirmAgainMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const deadline = screen.queryByText(/Reconfirma hasta/)
  expect(deadline).not.toBeInTheDocument()
})
