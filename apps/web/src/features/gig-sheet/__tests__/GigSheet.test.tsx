import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import { GigSheetScreen } from '../GigSheetScreen'
import { clickTryAgain } from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
}

function withNothingOptionalWritten() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        address: null,
        contact_name: null,
        contact_phone: null,
        soundcheck_time: null,
        gig_time: null,
      }),
    ),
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

it('opens the gig sheet its link opens, without asking to identify oneself', async () => {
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

it('shows the day, the address and whom to call', async () => {
  withTheLink()
  render(<GigSheetScreen />)

  const address = await screen.findByRole('region', { name: 'Dirección' })
  const contact = screen.getByRole('region', { name: 'A quién llamar' })
  const day = screen.getByText('Sábado 19 de diciembre')
  expect(day).toBeInTheDocument()
  const street = within(address).getByText('Calle Mayor, 12')
  const whomToCall = within(contact).getByText('Contact A, 600000000')
  expect(street).toBeInTheDocument()
  expect(whomToCall).toBeInTheDocument()
})

it('shows the times that were written and leaves out the rest', async () => {
  withTheLink()
  render(<GigSheetScreen />)

  const times = await screen.findByRole('region', { name: 'Horarios' })
  const rows = within(times).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Prueba de sonido: 17:00',
    'Concierto: 21:30',
  ])
})

it('shows the bands of the lineup', async () => {
  withTheLink()
  render(<GigSheetScreen />)

  const lineup = await screen.findByRole('region', {
    name: 'Las bandas del cartel',
  })
  const rows = within(lineup).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual(['Band A', 'Band B'])
})

it('leaves out what was not written', async () => {
  withTheLink()
  withNothingOptionalWritten()
  render(<GigSheetScreen />)

  await screen.findByRole('heading', { level: 1, name: 'Venue A' })
  const times = screen.queryByRole('region', { name: 'Horarios' })
  const contact = screen.queryByRole('region', { name: 'A quién llamar' })
  const address = screen.queryByRole('region', { name: 'Dirección' })
  expect(times).not.toBeInTheDocument()
  expect(contact).not.toBeInTheDocument()
  expect(address).not.toBeInTheDocument()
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
