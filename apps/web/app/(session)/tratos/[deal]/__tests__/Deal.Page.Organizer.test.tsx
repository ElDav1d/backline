import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  organizerCancelledMock,
  organizerCancelledWithoutMarginMock,
  organizerClosedMock,
  organizerNotReconfirmedMock,
  organizerReconfirmedMock,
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

it('goes back to the gig sheet, named after the venue', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'La sala' })
  expect(back).toHaveAttribute('href', '/hojas/sheet-link-a')
})

it('asks to set the times while there are none', async () => {
  render(<Page />)

  const lead = await screen.findByText(
    'Fija los horarios para que Juan pueda reconfirmar.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the deal is closed while there are no times', async () => {
  render(<Page />)

  const label = await screen.findByText('Cerrado')
  expect(label).toBeInTheDocument()
})

it('says what the piece is, who pays and how much each band puts in', async () => {
  render(<Page />)

  const deal = await screen.findByText(
    'Juan trae su pantalla de bajo el sábado 19 de diciembre. Pagáis 40 € en mano: 20 € Band A y 20 € Band B.',
  )
  expect(deal).toBeInTheDocument()
})

it('gives the phone of whoever rents the piece, to call them', async () => {
  render(<Page />)

  const call = await screen.findByRole('link', { name: 'Llamar' })
  expect(call).toHaveAttribute('href', 'tel:+34622222222')
})

it('names whoever rents the piece beside their phone', async () => {
  render(<Page />)

  const who = await screen.findByText('Juan, que alquila')
  expect(who).toBeInTheDocument()
})

it('does not give the day of the reconfirmed deal to whoever organizes', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const day = screen.queryByRole('region', { name: 'Para el día' })
  expect(day).not.toBeInTheDocument()
})

it('says until when whoever rents the piece may reconfirm, and the plan B', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Juan puede reconfirmar hasta el jueves 17 de diciembre. Si no, el trato se cancela y entra el plan B.',
  )
  expect(lead).toBeInTheDocument()
})

it('says who reconfirmed and when', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Juan reconfirmó el miércoles 16 de diciembre.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the deal is cancelled when it was not reconfirmed in time', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se canceló.',
  )
  expect(lead).toBeInTheDocument()
})

it('tells what to do once the deal is cancelled', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  const steps = await screen.findByText(
    'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
  )
  expect(steps).toBeInTheDocument()
})

it('leads to publishing another wanted of the piece once the deal is cancelled', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  const publish = await screen.findByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  expect(publish).toHaveAttribute(
    'href',
    '/hojas/sheet-link-a/piezas/7/se-busca',
  )
})

it('does not give the phone of a deal that was cancelled', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const call = screen.queryByRole('link', { name: 'Llamar' })
  expect(call).not.toBeInTheDocument()
})

it('does not lead to publishing another wanted when the API does not allow it', async () => {
  withDeal(organizerCancelledWithoutMarginMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const publish = screen.queryByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  expect(publish).not.toBeInTheDocument()
})

it('leads to publishing another wanted when a party cancelled the deal', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  const publish = await screen.findByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  expect(publish).toBeInTheDocument()
})
