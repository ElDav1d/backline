import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import {
  DATA_CACHE_KEY,
  DATA_VERSION,
} from '@/shared/data-cache/data-cache-key'
import { act, render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { reconfirmedMock } from './mocks'

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

function withTheDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// The new data arrive a moment after the screen shows what the device kept.
function withTheDealAfterAMoment(deal: object) {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, async () => {
      await delay(100)
      return HttpResponse.json(deal)
    }),
  )
}

function withAReadThatNeverEnds() {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, async () => {
      await delay('infinite')
      return HttpResponse.json(reconfirmedMock)
    }),
  )
}

// The phone has no signal, and the browser knows it: nothing arrives.
function withoutSignalOnThePhone() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.error()))
}

// There is signal, and the API does not let this person read the deal.
function withTheDealRefused() {
  server.use(
    http.get(
      `${API_BASE}/deals/:deal`,
      () => new HttpResponse(null, { status: 403 }),
    ),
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

// What the device kept of the deal yesterday at 19:10.
function withTheDealKeptSinceYesterday(version = DATA_VERSION) {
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
            queryKey: ['deal', 1],
            queryHash: JSON.stringify(['deal', 1]),
            state: {
              data: reconfirmedMock,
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

// The notice goes first in the page: the button to sign out has a region of its
// own, at the end, which says when it is closing.
async function findNotice() {
  const [notice] = await screen.findAllByRole('status')
  if (notice === undefined) throw new Error('The page has no notice')
  return notice
}

it('says when the data are from, also with signal', async () => {
  withTheDeal(reconfirmedMock)
  render(<Page />)

  const notice = await screen.findByText(
    /^Actualizado hoy a las \d{1,2}:\d{2}\.$/,
  )

  expect(notice).toBeVisible()
})

it('shows what the phone kept, and says it is without signal', async () => {
  withTheDealKeptSinceYesterday()
  withoutSignalOnThePhone()
  render(<Page />)

  const notice = await findNotice()

  await waitFor(() => {
    expect(notice).toHaveTextContent(
      /^Sin conexión\. Esto es lo que había ayer a las 19:10; puede haber cambiado\.$/,
    )
  })
  const kept = screen.getByText('Reconfirmado')
  expect(kept).toBeVisible()
})

it('drops a deal kept before it gave the plan B and who vouches', async () => {
  withTheDealKeptSinceYesterday('3')
  withoutSignalOnThePhone()
  render(<Page />)

  const alert = await screen.findByRole('alert')

  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cargar el trato/i)
  })
})

it('says it could not load when there is no signal and the phone kept nothing', async () => {
  withoutSignalOnThePhone()
  render(<Page />)

  const alert = await screen.findByRole('alert')

  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cargar el trato/i)
  })
})

it('announces that the signal is back once the new data arrive', async () => {
  withTheDealKeptSinceYesterday()
  withoutSignalOnThePhone()
  render(<Page />)
  const status = await findNotice()
  await waitFor(() => {
    expect(status).toHaveTextContent(/^Sin conexión\./)
  })

  withTheDeal(reconfirmedMock)
  theSignalComesBack()

  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado hoy a las/)
  })
  expect(status).not.toHaveAttribute('aria-live', 'off')
})

it('does not announce a change of the time alone', async () => {
  withTheDealKeptSinceYesterday()
  withTheDealAfterAMoment(reconfirmedMock)
  render(<Page />)
  const status = await findNotice()
  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado ayer a las 19:10\.$/)
  })

  await waitFor(() => {
    expect(status).toHaveTextContent(/^Actualizado hoy a las/)
  })

  expect(status).toHaveAttribute('aria-live', 'off')
})

it('says the data shown are from yesterday while they are read again', async () => {
  withTheDealKeptSinceYesterday()
  withAReadThatNeverEnds()
  render(<Page />)

  const notice = await findNotice()

  expect(notice).toHaveTextContent(/^Actualizado ayer a las 19:10\.$/)
})

it('reads even when the browser says, wrongly, that there is no signal', async () => {
  withTheBrowserWrongAboutTheSignal()
  withTheDeal(reconfirmedMock)
  render(<Page />)

  const notice = await screen.findByText(
    /^Actualizado hoy a las \d{1,2}:\d{2}\.$/,
  )

  expect(notice).toBeVisible()
})

it('stops showing the deal it kept, and deletes it, when the API refuses it', async () => {
  navigation.searchParams = new URLSearchParams({ identificado: '' })
  withTheDealKeptSinceYesterday()
  withTheDealRefused()
  render(<Page />)

  await waitFor(() => {
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/no se ha podido cargar el trato/i)
  })
  const kept = screen.queryByText('Reconfirmado')
  expect(kept).not.toBeInTheDocument()
  await waitFor(() => {
    expect(localStorage.getItem(DATA_CACHE_KEY)).not.toContain('Pantalla')
  })
})

// The API may take a minute to wake up: until it answers, what shows would be
// of whoever used the browser before.
it('stops showing the deal as soon as somebody identifies in another tab, before the API answers', async () => {
  withTheDeal(reconfirmedMock)
  render(<Page />)
  const label = await screen.findByText('Reconfirmado')
  withAReadThatNeverEnds()
  localStorage.setItem('identified-at', '1798628400000')

  act(() => {
    window.dispatchEvent(new StorageEvent('storage'))
  })

  await waitFor(() => {
    expect(label).not.toBeInTheDocument()
  })
})
