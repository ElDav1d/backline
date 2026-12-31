import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickChoose } from './helpers'
import {
  choosableRepliesMock,
  contactSheetMock,
  gigSheetMock,
  linkMock,
} from './mocks'

// Keeps what is sent to choose the reply.
function withChoiceRecorded() {
  const sent: unknown[] = []
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/choice`,
      async ({ request }) => {
        sent.push(await request.json())
        return HttpResponse.json({})
      },
    ),
  )
  return sent
}

function withChoosingFailing() {
  server.use(
    http.put(`${API_BASE}/gig-sheets/:link/wanted/:wanted/choice`, () =>
      HttpResponse.json({ code: 'email_not_sent' }, { status: 503 }),
    ),
  )
}

// The sheet does not say whom to call, which the deal gives.
function withoutWhomToCall() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(gigSheetMock),
    ),
  )
}

function withWhomToCallWithoutPhone() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({ ...contactSheetMock, contact_phone: null }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(contactSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(choosableRepliesMock),
    ),
  )
})

it('says whom whoever rents it will see to call', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Le enviaremos el trato a su correo. Cuando lo acepte, verá a quién llamar de tu hoja: Person A, 611 111 111.',
  )
  expect(said).toBeInTheDocument()
})

it('says choosing it accepts the deal in the name of whoever organizes', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Al elegirla, aceptas el trato por el cartel: le pagas tú los 40 € y respondes si algo se rompe. Queda registrado a tu nombre, con tu correo organizer@mail.test y la fecha de hoy.',
  )
  expect(said).toBeInTheDocument()
})

it('chooses the reply', async () => {
  const sent = withChoiceRecorded()
  render(<Page />)

  await clickChoose()

  await waitFor(() => {
    expect(sent).toEqual([{ reply: 1 }])
  })
})

it('says it could not choose it when choosing fails', async () => {
  withChoosingFailing()
  render(<Page />)

  await clickChoose()

  const notice = await screen.findByText(
    'No se ha podido elegir. Lo escrito sigue aquí: vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})

it('says the choice was withdrawn when it comes back from withdrawing it', async () => {
  navigation.searchParams = new URLSearchParams({ eleccion: 'retirada' })
  render(<Page />)

  const notice = await screen.findByText(
    'Has retirado la elección. Le hemos avisado por correo.',
  )
  expect(notice).toBeInTheDocument()
})

it('does not offer to choose it while the sheet does not say whom to call', async () => {
  withoutWhomToCall()
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(choose).not.toBeInTheDocument()
})

it('does not offer to choose it while the sheet names whom to call without a phone', async () => {
  withWhomToCallWithoutPhone()
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(choose).not.toBeInTheDocument()
})
