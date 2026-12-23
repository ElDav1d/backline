import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { DATA_CACHE_KEY } from '@/shared/data-cache/data-cache-key'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import {
  afterGigMock,
  cancelledMock,
  gigDayMock,
  notReconfirmedMock,
  reconfirmedMock,
  toReconfirmMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// What a device saved of the deal before it had its final times: without
// them, and in the shape of the first version of what is saved.
function withTheDealSavedBeforeItsTimes() {
  const added = [
    'reconfirm_until',
    'delivery_time',
    'pickup_time',
    'changed_times',
  ]
  const old = Object.fromEntries(
    Object.entries(toReconfirmMock).filter(([key]) => !added.includes(key)),
  )
  localStorage.setItem(
    DATA_CACHE_KEY,
    JSON.stringify({
      timestamp: Date.now(),
      buster: '1',
      clientState: {
        mutations: [],
        queries: [
          {
            queryKey: ['deal', 1],
            queryHash: JSON.stringify(['deal', 1]),
            state: {
              data: old,
              dataUpdateCount: 1,
              dataUpdatedAt: Date.now(),
              error: null,
              errorUpdateCount: 0,
              errorUpdatedAt: 0,
              fetchFailureCount: 0,
              fetchFailureReason: null,
              fetchMeta: null,
              isInvalidated: false,
              status: 'success',
              fetchStatus: 'idle',
            },
          },
        ],
      },
    }),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it('names the page after the piece', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo',
  })
  expect(title).toBeInTheDocument()
})

it('gives whoever rents the piece no way back to a sheet', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const back = screen.queryByRole('link', { name: 'La sala' })
  expect(back).not.toBeInTheDocument()
})

it('says the deal is closed while there are no times', async () => {
  render(<Page />)

  const label = await screen.findByText('Cerrado')
  expect(label).toBeInTheDocument()
})

it('says who sets the times and that an email will ask to reconfirm them', async () => {
  render(<Page />)

  const lead = await screen.findByText(
    'Ana fijará las horas unos días antes, y te llegará un correo para reconfirmarlas.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the deal in a sentence', async () => {
  render(<Page />)

  const deal = await screen.findByText(
    'Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.',
  )
  expect(deal).toBeInTheDocument()
})

it('says until when to reconfirm once the times are set', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se cancela.',
  )
  expect(lead).toBeInTheDocument()
})

it('says the deal is not reconfirmed yet once the times are set', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const label = await screen.findByText('Sin reconfirmar')
  expect(label).toBeInTheDocument()
})

it('does not name the plan B to whoever rents the piece', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const planB = screen.queryByText(/plan B/)
  expect(planB).not.toBeInTheDocument()
})

it('says the deal is reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const label = await screen.findByText('Reconfirmado')
  expect(label).toBeInTheDocument()
})

it('gives the address of the day once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const address = within(section).getByText(
    'La sala, Calle Mayor, 12, Vitoria-Gasteiz',
  )
  expect(address).toBeInTheDocument()
})

it('opens the address of the day in a map once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const map = within(section).getByRole('link', { name: 'Abrir en el mapa' })
  expect(map).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/?api=1&query=Calle%20Mayor%2C%2012%2C%20Vitoria-Gasteiz',
  )
})

it('names whoever organizes beside their phone once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const who = within(section).getByText('Ana, que organiza')
  expect(who).toBeInTheDocument()
})

it('lets whoever rents the piece call whoever organizes on the day once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const call = within(section).getByRole('link', { name: 'Llamar' })
  expect(call).toHaveAttribute('href', 'tel:+34611111111')
})

it('does not give the day before the deal is reconfirmed', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const day = screen.queryByRole('region', { name: 'Para el día' })
  expect(day).not.toBeInTheDocument()
})

it('says the deal is cancelled when it was not reconfirmed in time', async () => {
  withDeal(notReconfirmedMock)
  render(<Page />)

  const label = await screen.findByText('Cancelado')
  expect(label).toBeInTheDocument()
})

it('says the piece is no longer needed when the deal was not reconfirmed in time', async () => {
  withDeal(notReconfirmedMock)
  render(<Page />)

  const lead = await screen.findByText(
    'No reconfirmaste hasta el jueves 17 de diciembre y el trato se canceló: ya no hace falta que lleves tu pantalla de bajo.',
  )
  expect(lead).toBeInTheDocument()
})

it('does not give whoever rents the piece their own phone to call', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const own = screen.queryByText('Juan, que alquila')
  expect(own).not.toBeInTheDocument()
})

it('does not offer a way to publish another wanted to whoever rents the piece', async () => {
  withDeal(notReconfirmedMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const publish = screen.queryByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  expect(publish).not.toBeInTheDocument()
})

it('gives the day of the gig, with its phone, on the day of the gig', async () => {
  withDeal(gigDayMock)
  render(<Page />)

  const section = await screen.findByRole('region', { name: 'Para el día' })
  const call = within(section).getByRole('link', { name: 'Llamar' })
  expect(call).toHaveAttribute('href', 'tel:+34611111111')
})

it('says what the gig was and the deal the day after the gig', async () => {
  withDeal(afterGigMock)
  render(<Page />)

  const deal = await screen.findByText(
    'El concierto fue el sábado 19 de diciembre, en La sala. El trato: llevar tu pantalla de bajo y cobrar 40 € en mano.',
  )
  expect(deal).toBeInTheDocument()
})

it('says the deal is cancelled when one of its parties cancelled it', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  const label = await screen.findByText('Cancelado')
  expect(label).toBeInTheDocument()
})

it('reads the deal again when the device saved it before its times', async () => {
  withTheDealSavedBeforeItsTimes()
  withDeal(toReconfirmMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se cancela.',
  )
  expect(lead).toBeInTheDocument()
})
