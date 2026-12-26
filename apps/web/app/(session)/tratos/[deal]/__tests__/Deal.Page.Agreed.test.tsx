import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import {
  cancelledMock,
  closedMock,
  organizerReconfirmedMock,
  reconfirmedMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// The reconfirmed deal as the photo writes it: accepted on two days.
const agreedDeal = {
  ...reconfirmedMock,
  organizer_accepted_at: '2026-12-14T20:05:00Z',
  supplier_accepted_at: '2026-12-15T17:20:00Z',
  terms: { ...reconfirmedMock.terms, vouched: true },
}

async function agreedPart(name: string) {
  const agreed = await screen.findByRole('group', { name: 'Todo lo acordado' })
  return within(agreed).getByRole('region', { name })
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(agreedDeal)
})

it('keeps what was agreed closed, saying what is inside', async () => {
  render(<Page />)

  const agreed = await screen.findByRole('group', { name: 'Todo lo acordado' })
  expect(agreed).not.toHaveAttribute('open')
  const hint = screen.getByText(
    'La pieza, el dinero, la recogida y quién aceptó',
  )
  expect(hint).toBeInTheDocument()
})

it('says which piece it is and how it is', async () => {
  render(<Page />)

  const piece = await agreedPart('La pieza')
  expect(piece).toHaveTextContent('Pantalla de bajo 4×10, a 8 Ω. Con ruedas.')
})

it('says where and when the piece is delivered and picked up', async () => {
  render(<Page />)

  const handOver = await agreedPart('Entrega y recogida')
  expect(handOver).toHaveTextContent(
    'En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la prueba de sonido, a las 17:00, y se recoge al acabar, sobre las 0:30.',
  )
})

it('says one o’clock in the singular where the piece changes hands', async () => {
  withDeal({
    ...agreedDeal,
    delivery_time: '01:15:00',
    pickup_time: '01:00:00',
  })
  render(<Page />)

  const handOver = await agreedPart('Entrega y recogida')
  expect(handOver).toHaveTextContent(
    'a la 1:15, y se recoge al acabar, sobre la 1:00.',
  )
})

it('says the times are set later while there are none', async () => {
  withDeal(closedMock)
  render(<Page />)

  const handOver = await agreedPart('Entrega y recogida')
  expect(handOver).toHaveTextContent(
    'En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
  )
})

it('says the price, who pays it and who pays what breaks', async () => {
  render(<Page />)

  const money = await agreedPart('El dinero')
  expect(money).toHaveTextContent(
    '40 €, en mano al entregar. Te los paga Ana, que organiza.',
  )
  expect(money).toHaveTextContent('Si algo se rompe, responde Ana.')
})

it('tells whoever organizes that they pay and answer for what breaks', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  const money = await agreedPart('El dinero')
  expect(money).toHaveTextContent(
    '40 €, en mano al entregar. Se los pagas tú a Juan.',
  )
  expect(money).toHaveTextContent('Si algo se rompe, respondes tú.')
})

it('says who the two parties are and that the lineup knows one', async () => {
  render(<Page />)

  const parties = await agreedPart('Las dos partes')
  expect(parties).toHaveTextContent(
    'Alquila Juan. Por el cartel, Ana, que organiza. Alguien del cartel conoce a Juan.',
  )
})

it('says when each party accepted', async () => {
  render(<Page />)

  const parties = await agreedPart('Las dos partes')
  expect(parties).toHaveTextContent(
    'Ana lo aceptó el lunes 14 de diciembre a las 21:05, y Juan el martes 15 a las 18:20.',
  )
})

it('says nothing of the lineup knowing whoever rents when nobody does', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const parties = await agreedPart('Las dos partes')
  expect(parties).not.toHaveTextContent('Alguien del cartel conoce')
})

it('gives what was agreed to whoever organizes too', async () => {
  withDeal(organizerReconfirmedMock)
  render(<Page />)

  const parties = await agreedPart('Las dos partes')
  expect(parties).toHaveTextContent('Alquila Juan.')
})

it('keeps what was agreed once the deal is cancelled', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  const piece = await agreedPart('La pieza')
  expect(piece).toBeInTheDocument()
})
