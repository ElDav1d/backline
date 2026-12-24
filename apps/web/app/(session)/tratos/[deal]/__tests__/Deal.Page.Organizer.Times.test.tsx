import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  organizerClosedMock,
  organizerNotReconfirmedMock,
  organizerReconfirmedMock,
  organizerToReconfirmAgainMock,
  organizerPickupChangedMock,
  organizerBothChangedMock,
  organizerToReconfirmMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(organizerClosedMock)
})

it('leads to setting the times while there are none', async () => {
  render(<Page />)

  const set = await screen.findByRole('link', { name: 'Fijar los horarios' })
  expect(set).toHaveAttribute('href', '/tratos/1/horarios')
})

it('leads to changing the times once they are set', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  const change = await screen.findByRole('link', {
    name: 'Cambiar los horarios',
  })
  expect(change).toHaveAttribute('href', '/tratos/1/horarios')
})

it('still leads to changing the times once they are reconfirmed', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  const change = await screen.findByRole('link', {
    name: 'Cambiar los horarios',
  })
  expect(change).toHaveAttribute('href', '/tratos/1/horarios')
})

it('does not lead to the times once the deal is cancelled', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const change = screen.queryByRole('link', { name: 'Cambiar los horarios' })
  expect(change).not.toBeInTheDocument()
})

it('gives the time of pickup while it is to be reconfirmed', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  const pickup = await screen.findByText('Recoge a las')
  expect(pickup.nextElementSibling).toHaveTextContent('0:30')
})

it('gives the time of delivery while it is to be reconfirmed', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  const delivery = await screen.findByText('Entrega a las')
  expect(delivery.nextElementSibling).toHaveTextContent('17:00')
})

it('keeps the time of delivery in front of whoever organizes once reconfirmed', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  const delivery = await screen.findByText('Entrega a las')
  expect(delivery.nextElementSibling).toHaveTextContent('17:00')
})

it('says the new time is not reconfirmed yet and to call if there is no answer', async () => {
  withDeal(organizerToReconfirmAgainMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Has cambiado la hora a la que Juan entrega su pantalla de bajo, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the new time of pickup is not reconfirmed yet', async () => {
  withDeal(organizerPickupChangedMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Has cambiado la hora a la que Juan recoge su pantalla de bajo, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the two new times are not reconfirmed yet', async () => {
  withDeal(organizerBothChangedMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Has cambiado las horas a las que Juan entrega y recoge su pantalla de bajo, y todavía no ha reconfirmado las nuevas. Si no contesta, pégale un toque por si acaso.',
  )
  expect(lead).toBeInTheDocument()
})

it('labels a pickup at one o’clock in the singular for whoever organizes', async () => {
  withDeal(organizerPickupChangedMock)
  render(<Page />)

  const pickup = await screen.findByText('Recoge a la')
  expect(pickup.nextElementSibling).toHaveTextContent('1:00')
})

it('labels a delivery at one o’clock in the singular for whoever organizes', async () => {
  withDeal({ ...organizerToReconfirmMock, delivery_time: '01:00:00' })
  render(<Page />)

  const delivery = await screen.findByText('Entrega a la')
  expect(delivery.nextElementSibling).toHaveTextContent('1:00')
})

it('names no deadline once a time changed after it was reconfirmed', async () => {
  withDeal(organizerToReconfirmAgainMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const deadline = screen.queryByText(/puede reconfirmar hasta/)
  expect(deadline).not.toBeInTheDocument()
})

it('does not offer whoever organizes to reconfirm', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const reconfirm = screen.queryByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).not.toBeInTheDocument()
})
