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

// Notes which wanted has its public page generated again, and the city whose
// board changes with it.
function withTheRegeneratedNoted() {
  const regenerated: string[] = []
  server.use(
    http.post('/se-busca/:wanted/regenerar', ({ params, request }) => {
      const city = new URL(request.url).searchParams.get('ciudad')
      regenerated.push(`${String(params.wanted)} ${String(city)}`)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return regenerated
}

it('generates the public page of its wanted again once it is accepted', async () => {
  withAcceptanceRecorded()
  const regenerated = withTheRegeneratedNoted()
  render(<Page />)

  await fillName('Supplier A')
  await fillPhone('600 000 000')
  await clickAccept()

  await waitFor(() => {
    expect(regenerated).toEqual(['7 City A'])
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

it.each([
  '611111111',
  '611 111 111',
  '611-111-111',
  '+34 611 111 111',
  '0034 611 111 111',
  '000 000 000',
])('accepts the deal with the phone written %s', async (phone) => {
  const sent = withAcceptanceRecorded()
  render(<Page />)

  await fillName('Supplier A')
  await fillPhone(phone)
  await clickAccept()

  await waitFor(() => {
    expect(sent).toEqual([{ name: 'Supplier A', phone }])
  })
})

it.each([
  'hola',
  '611 111 11',
  '611 111 1111',
  '611 111 11a',
  '+33 611 111 111',
  '0033 611 111 111',
  '0034 61111',
  '0033 12345',
])(
  'does not accept the deal with the phone written %s, and says so on its field',
  async (written) => {
    const sent = withAcceptanceRecorded()
    render(<Page />)

    await fillName('Supplier A')
    await fillPhone(written)
    await clickAccept()

    const phone = await screen.findByRole('textbox', { name: /Tu teléfono/ })
    const name = screen.getByRole('textbox', { name: /Tu nombre/ })
    await waitFor(() => {
      expect(phone).toHaveFocus()
    })
    expect(phone).toBeInvalid()
    expect(phone).toHaveAccessibleDescription(
      'A ese teléfono le falta o le sobra algo. Escríbelo con sus 9 cifras, como 611 111 111.',
    )
    expect(name).toHaveValue('Supplier A')
    expect(sent).toEqual([])
  },
)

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
