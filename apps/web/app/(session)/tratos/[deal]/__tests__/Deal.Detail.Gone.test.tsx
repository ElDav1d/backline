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
