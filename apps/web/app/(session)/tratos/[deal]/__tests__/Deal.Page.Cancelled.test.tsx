import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  cancelledMock,
  notReconfirmedMock,
  organizerCancelledMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it('does not blame whoever rents the piece for not reconfirming when a party cancelled the deal', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const blame = screen.queryByText(/No reconfirmaste/)
  expect(blame).not.toBeInTheDocument()
})

it('does not tell whoever organizes that nobody reconfirmed when a party cancelled the deal', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const blame = screen.queryByText(/no reconfirmó/)
  expect(blame).not.toBeInTheDocument()
})

it('stops saying to bring the piece once a party cancelled the deal', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const deal = screen.queryByText(/Llevas tu pantalla de bajo/)
  expect(deal).not.toBeInTheDocument()
})

it('stops saying to bring the piece once the deal was not reconfirmed in time', async () => {
  withDeal(notReconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const deal = screen.queryByText(/Llevas tu pantalla de bajo/)
  expect(deal).not.toBeInTheDocument()
})

it('tells whoever organizes what to do when a party cancelled the deal', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  const steps = await screen.findByText(
    'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
  )
  expect(steps).toBeInTheDocument()
})

it('does not ask whoever rents the piece to tell the bands', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const steps = screen.queryByText(/Avisa a las bandas del cartel/)
  expect(steps).not.toBeInTheDocument()
})

it('stops giving whoever organizes the time of delivery once the deal is cancelled', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const delivery = screen.queryByText('Entrega a las')
  expect(delivery).not.toBeInTheDocument()
})
