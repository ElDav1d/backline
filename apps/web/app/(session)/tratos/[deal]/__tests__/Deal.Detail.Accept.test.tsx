import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickAccept, fillName, fillPhone } from './helpers'

// Keeps what is sent to accept the deal.
function withAcceptanceRecorded() {
  const sent: unknown[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/acceptance`, async ({ request }) => {
      sent.push(await request.json())
      return HttpResponse.json({})
    }),
  )
  return sent
}

function withAcceptingFailing() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/acceptance`, () =>
      HttpResponse.json({ code: 'email_not_sent' }, { status: 503 }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('accepts the deal with the name and the phone written', async () => {
  const sent = withAcceptanceRecorded()
  render(<Page />)

  await fillName('Supplier A')
  await fillPhone('600 000 000')
  await clickAccept()

  await waitFor(() => {
    expect(sent).toEqual([{ name: 'Supplier A', phone: '600 000 000' }])
  })
})

it('goes to the deal once it is accepted', async () => {
  withAcceptanceRecorded()
  render(<Page />)

  await fillName('Supplier A')
  await fillPhone('600 000 000')
  await clickAccept()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/tratos/1')
  })
})

it('asks for the phone when it is missing', async () => {
  render(<Page />)

  await fillName('Supplier A')
  await clickAccept()

  const error = await screen.findByText(
    'Escribe tu teléfono: quien organiza lo necesita para el día.',
  )
  expect(error).toBeInTheDocument()
})

it('asks for the name when it is missing', async () => {
  render(<Page />)

  await fillPhone('622 222 222')
  await clickAccept()

  const error = await screen.findByText(
    'Escribe tu nombre: así sabrá quien organiza a quién llamar.',
  )
  expect(error).toBeInTheDocument()
})

it('puts the focus on the name when both are missing', async () => {
  render(<Page />)

  await clickAccept()

  const name = await screen.findByRole('textbox', { name: /Tu nombre/ })
  await waitFor(() => {
    expect(name).toHaveFocus()
  })
})

it('says it could not accept the deal when it fails', async () => {
  withAcceptingFailing()
  render(<Page />)

  await fillName('Supplier A')
  await fillPhone('600 000 000')
  await clickAccept()

  const notice = await screen.findByText(
    'No se ha podido aceptar el trato. Lo escrito sigue aquí: vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})
