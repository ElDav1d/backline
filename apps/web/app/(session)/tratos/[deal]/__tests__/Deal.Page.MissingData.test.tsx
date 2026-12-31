import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { closedMock, reconfirmedMock } from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// A deal whose sheet, or whose reply, is from before some of its data were
// asked.
function withTheTerms(deal: { terms: object }, missing: object) {
  withDeal({ ...deal, terms: { ...deal.terms, ...missing } })
}

async function agreedPart(name: string) {
  const agreed = await screen.findByRole('group', { name: 'Todo lo acordado' })
  return within(agreed).getByRole('region', { name })
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it('names the city alone when the sheet has no venue', async () => {
  withTheTerms(closedMock, { venue: null })
  render(<Page />)

  const deal = await screen.findByText(
    'Llevas tu pantalla de bajo a Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.',
  )
  expect(deal).toBeInTheDocument()
})

it('names the venue alone when the sheet has no city', async () => {
  withTheTerms(closedMock, { city: null })
  render(<Page />)

  const deal = await screen.findByText(
    'Llevas tu pantalla de bajo a La sala, el sábado 19 de diciembre. Cobras 40 € en mano.',
  )
  expect(deal).toBeInTheDocument()
})

it('says where the piece changes hands without the address the sheet lacks', async () => {
  withTheTerms(closedMock, { address: null })
  render(<Page />)

  const handOver = await agreedPart('Entrega y recogida')
  expect(handOver).toHaveTextContent('En La sala, Vitoria-Gasteiz. Se entrega')
})

it('says when the piece changes hands when the sheet does not say where', async () => {
  withTheTerms(closedMock, { venue: null, city: null, address: null })
  render(<Page />)

  const handOver = await agreedPart('Entrega y recogida')
  const said = within(handOver).getByText(
    'Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
  )
  expect(said).toBeInTheDocument()
})

it('searches the map with the address alone when the sheet has no city', async () => {
  withTheTerms(reconfirmedMock, { city: null })
  render(<Page />)

  const map = await screen.findByRole('link', { name: 'Abrir en el mapa' })
  expect(map).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/?api=1&query=Calle%20Mayor%2C%2012',
  )
})

it('names the piece alone when whoever replied did not say how it is', async () => {
  withTheTerms(closedMock, { reply_specs: null })
  render(<Page />)

  const piece = await agreedPart('La pieza')
  const said = within(piece).getByText('Pantalla de bajo.')
  expect(said).toBeInTheDocument()
})
