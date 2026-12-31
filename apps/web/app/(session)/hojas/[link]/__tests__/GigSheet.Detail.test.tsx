import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withTheSheetNeverArriving() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay('infinite')
    }),
  )
}

function withTheReadFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => {
      if (!failing) return HttpResponse.json(gigSheetMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

it('opens the gig sheet its link opens, without asking for an email or a code', async () => {
  withTheLink()
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Venue A',
  })
  expect(title).toBeInTheDocument()
  expect(navigation.push).not.toHaveBeenCalled()
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('shows the day of the gig', async () => {
  withTheLink()
  render(<Page />)

  const day = await screen.findByText('Sábado 19 de diciembre')
  expect(day).toBeInTheDocument()
})

it('shows the day of the gig, whatever the clock of the device says', async () => {
  withTheLink()
  const before = process.env.TZ
  process.env.TZ = 'America/New_York'
  try {
    render(<Page />)
    await screen.findByRole('heading', { level: 1, name: 'Venue A' })
  } finally {
    process.env.TZ = before
  }

  const day = screen.getByText('Sábado 19 de diciembre')
  expect(day).toBeInTheDocument()
})

it('says it could not open it, and tries again when asked', async () => {
  withTheLink()
  withTheReadFailingOnce()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })

  await clickTryAgain()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Venue A',
  })
  expect(title).toBeVisible()
})

it('titles the tab as the bar, while the sheet is read and once it arrives', async () => {
  withTheLink()
  render(<Page />)

  const whileReading = document.title
  await screen.findByRole('heading', { level: 1, name: 'Venue A' })

  expect(whileReading).toBe('La hoja del concierto · noroadie')
  expect(document.title).toBe('Venue A · noroadie')
})

it('says it is opening the sheet while it is read, and that the first time may take a minute', async () => {
  withTheLink()
  withTheSheetNeverArriving()
  render(<Page />)

  const opening = await screen.findByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  expect(opening).toBeVisible()
})

it('does not say when the data are from while there are none', async () => {
  withTheLink()
  withTheSheetNeverArriving()
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: /la hoja/i })
  const from = screen.queryByText(/^Actualizado/)
  expect(from).not.toBeInTheDocument()
})

it('stops saying it is opening the sheet once it arrives', async () => {
  withTheLink()
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Venue A' })

  const opening = screen.queryByText(/^Abriendo la hoja/)
  expect(opening).not.toBeInTheDocument()
})

it('keeps saying it is opening to whoever has not said who they are yet, although the sheet arrived', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)
  const notice = await screen.findByRole('status')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/^Actualizado hoy/)
  })

  const opening = screen.getByText(/^Abriendo la hoja/)
  expect(opening).toBeVisible()
})
