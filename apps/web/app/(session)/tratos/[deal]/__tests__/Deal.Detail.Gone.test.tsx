import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { declinedMock, expiredMock, withdrawnMock } from './mocks'

function withLinkAnswering(body: object) {
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () =>
      HttpResponse.json(body, { status: 403 }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('says the deal is no longer available once the choice is withdrawn', async () => {
  withLinkAnswering(withdrawnMock)
  render(<Page />)

  const said = await screen.findByText(
    'Este trato ya no está disponible: quien organiza ha elegido otra respuesta o ha retirado su elección. Gracias por echar un cable.',
  )
  expect(said).toBeInTheDocument()
})

it('says the deadline to accept it is over', async () => {
  withLinkAnswering(expiredMock)
  render(<Page />)

  const said = await screen.findByText(
    'Se acabó el plazo para aceptar este trato. Ya no hace falta que hagas nada.',
  )
  expect(said).toBeInTheDocument()
})

it('says whoever organizes was told it cannot be brought', async () => {
  withLinkAnswering(declinedMock)
  render(<Page />)

  const said = await screen.findByText(
    'Le hemos dicho a Organizer A que no puedes llevarla. Ya no hace falta que hagas nada. Gracias por avisar.',
  )
  expect(said).toBeInTheDocument()
})

it('says the day, the venue and the piece once it is gone', async () => {
  withLinkAnswering(withdrawnMock)
  render(<Page />)

  const day = await screen.findByText(
    'Sábado 19 de diciembre, en Venue A, City A.',
  )
  expect(day).toBeInTheDocument()
})

it('does not offer to accept a deal that is gone', async () => {
  withLinkAnswering(expiredMock)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Te han elegido' })
  const accept = screen.queryByRole('button', { name: 'Aceptar el trato' })
  expect(accept).not.toBeInTheDocument()
})

it('says which piece it was and how it is once it is gone', async () => {
  withLinkAnswering(withdrawnMock)
  render(<Page />)

  const piece = await screen.findByText(
    'Pantalla de bajo 4×10, a 8 Ω. Con ruedas.',
  )
  expect(piece).toBeInTheDocument()
})

// The API leaves out what the sheet does not have.
it('says the piece alone once it is gone when the sheet does not say how it is', async () => {
  withLinkAnswering({
    code: 'deal_expired',
    deal_gone: { gig_date: '2026-12-19', piece: 'pantalla de bajo' },
  })
  render(<Page />)

  const piece = await screen.findByText('Pantalla de bajo.')
  expect(piece).toBeInTheDocument()
})

it('says the day alone once it is gone when the sheet does not say where', async () => {
  withLinkAnswering({
    code: 'deal_expired',
    deal_gone: { gig_date: '2026-12-19', piece: 'pantalla de bajo' },
  })
  render(<Page />)

  const day = await screen.findByText('Sábado 19 de diciembre.')
  expect(day).toBeInTheDocument()
})
