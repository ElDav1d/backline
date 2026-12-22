import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import {
  DATA_CACHE_KEY,
  DATA_VERSION,
} from '@/shared/data-cache/data-cache-key'
import { act, render, screen, waitFor } from '@/testing/render'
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

// The new data arrive a moment after the screen shows what the device kept.
function withTheSheetAfterAMoment(sheet: object) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay(100)
      return HttpResponse.json(sheet)
    }),
  )
}

function withAReadThatNeverEnds() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay('infinite')
      return HttpResponse.json(gigSheetWithPiecesMock)
    }),
  )
}

// The phone has no signal, and the browser knows it: nothing arrives.
function withoutSignalOnThePhone() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.error()),
  )
}

// The browser says there is no signal, and there is.
function withTheBrowserWrongAboutTheSignal() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
}

// The signal comes back, and the browser says so.
function theSignalComesBack() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  act(() => {
    window.dispatchEvent(new Event('online'))
  })
}

// What the device kept of the sheet yesterday at 19:10, with the shape of the
// data of then.
function withTheSheetKeptSinceYesterday(version = DATA_VERSION) {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  yesterday.setHours(19, 10, 0, 0)
  localStorage.setItem(
    DATA_CACHE_KEY,
    JSON.stringify({
      timestamp: Date.now(),
      buster: version,
      clientState: {
        mutations: [],
        queries: [
          {
            queryKey: ['gig-sheet', linkMock],
            queryHash: JSON.stringify(['gig-sheet', linkMock]),
            state: {
              data: gigSheetWithPiecesMock,
              dataUpdateCount: 1,
              dataUpdatedAt: yesterday.getTime(),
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

it('says when the data are from, also with signal', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  const notice = await screen.findByText(
    /^Actualizado hoy a las \d{1,2}:\d{2}\.$/,
  )

  expect(notice).toBeVisible()
})

it('shows what the phone kept, and says it is without signal', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withoutSignalOnThePhone()
  render(<Page />)

  const notice = await screen.findByRole('status')

  await waitFor(() => {
    expect(notice).toHaveTextContent(
      /^Sin conexión\. Esto es lo que había ayer a las 19:10; puede haber cambiado\.$/,
    )
  })
  const kept = screen.getByText('Drum kit')
  expect(kept).toBeVisible()
})

it('says it could not load when there is no signal and the phone kept nothing', async () => {
  asAnaOfBandA()
  withoutSignalOnThePhone()
  render(<Page />)

  const alert = await screen.findByRole('alert')

  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  const loading = screen.queryByText(/^Abriendo la hoja/)
  expect(loading).not.toBeInTheDocument()
})

it('announces that the signal is back once the new data arrive', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withoutSignalOnThePhone()
  render(<Page />)
  const status = await screen.findByRole('status')
  await waitFor(() => {
    expect(status).toHaveTextContent(/^Sin conexión\./)
  })

  withTheSheet(gigSheetMock)
  theSignalComesBack()

  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado hoy a las/)
  })
  expect(status).not.toHaveAttribute('aria-live', 'off')
})

it('does not announce a change of the time alone', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withTheSheetAfterAMoment(gigSheetMock)
  render(<Page />)
  const status = await screen.findByRole('status')
  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado ayer a las 19:10\.$/)
  })

  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado hoy a las/)
  })

  expect(status).toHaveAttribute('aria-live', 'off')
})

it('says the data shown are from yesterday while they are read again', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withAReadThatNeverEnds()
  render(<Page />)

  const notice = await screen.findByRole('status')

  expect(notice).toHaveTextContent(/^Actualizado ayer a las 19:10\.$/)
})

it('reads even when the browser says, wrongly, that there is no signal', async () => {
  asAnaOfBandA()
  withTheBrowserWrongAboutTheSignal()
  withTheSheet(gigSheetMock)
  render(<Page />)

  const notice = await screen.findByText(
    /^Actualizado hoy a las \d{1,2}:\d{2}\.$/,
  )

  expect(notice).toBeVisible()
})

it('forgets what the phone kept when the data have changed shape since', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday('0')
  withoutSignalOnThePhone()
  render(<Page />)

  const alert = await screen.findByRole('alert')

  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
})
