import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import {
  DATA_CACHE_KEY,
  DATA_VERSION,
} from '@/shared/data-cache/data-cache-key'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { gigSheetMock, gigSheetWithPiecesMock, linkMock } from './mocks'

// Ana plays in Band A and said so on this device.
function asAnaOfBandA() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withTheSheet(sheet: object) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

function withoutSignal() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// What the device kept of the sheet a minute ago.
function withTheSheetKeptAMinuteAgo() {
  const updatedAt = Date.now() - 60_000
  localStorage.setItem(
    DATA_CACHE_KEY,
    JSON.stringify({
      timestamp: Date.now(),
      buster: DATA_VERSION,
      clientState: {
        mutations: [],
        queries: [
          {
            queryKey: ['gig-sheet', linkMock],
            queryHash: JSON.stringify(['gig-sheet', linkMock]),
            state: {
              data: gigSheetWithPiecesMock,
              dataUpdateCount: 1,
              dataUpdatedAt: updatedAt,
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

it('says "hoy" of what the device kept from earlier today when there is no signal', async () => {
  asAnaOfBandA()
  withTheSheetKeptAMinuteAgo()
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(
    /^Sin conexión\. Esto es lo que había hoy a las \d{1,2}:\d{2}; puede haber cambiado\.$/,
  )
  expect(notice).toBeVisible()
})

it('does not ask whom to call when the contact wrote nothing', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_name: null, contact_phone: null })
  render(<Page />)

  await screen.findByRole('link', { name: 'Abrir en el mapa' })

  const whoToCall = screen.queryByText('A quién llamo')
  expect(whoToCall).not.toBeInTheDocument()
})

it('does not ask whom to call when the contact only wrote blanks', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_name: '', contact_phone: null })
  render(<Page />)

  await screen.findByRole('link', { name: 'Abrir en el mapa' })

  const whoToCall = screen.queryByText('A quién llamo')
  expect(whoToCall).not.toBeInTheDocument()
})

it('asks whom to call with the name alone when there is no number', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    contact_name: 'Contact A',
    contact_phone: null,
  })
  render(<Page />)

  const name = await screen.findByText('Contact A')

  const call = screen.queryByRole('link', { name: 'Llamar' })
  expect(name).toBeVisible()
  expect(call).not.toBeInTheDocument()
})
