import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import { GigSheetScreen } from '../GigSheetScreen'
import { clickTryAgain } from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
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
  render(<GigSheetScreen />)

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
  render(<GigSheetScreen />)

  const day = await screen.findByText('Sábado 19 de diciembre')
  expect(day).toBeInTheDocument()
})

it('says it could not open it, and tries again when asked', async () => {
  withTheLink()
  withTheReadFailingOnce()
  render(<GigSheetScreen />)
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
