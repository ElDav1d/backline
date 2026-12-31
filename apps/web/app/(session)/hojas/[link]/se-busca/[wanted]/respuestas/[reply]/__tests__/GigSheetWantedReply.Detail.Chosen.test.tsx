import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { chosenRepliesMock, contactSheetMock, linkMock } from './mocks'

// Whoever looks may read the replies, and not withdraw the choice.
function withoutWithdrawing() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({ ...chosenRepliesMock, actions: ['read_replies'] }),
    ),
  )
}

beforeEach(() => {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(contactSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(chosenRepliesMock),
    ),
  )
})

it('says the reply is chosen and waits for its author to accept it', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  render(<Page />)

  const notice = await screen.findByText(
    'La has elegido. Le hemos enviado el trato a su correo, y se cierra cuando lo acepte. Hasta entonces puedes retirar la elección o elegir otra; si lo haces, le avisaremos.',
  )
  expect(notice).toBeInTheDocument()
})

it('leads to withdrawing the choice', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  render(<Page />)

  const withdraw = await screen.findByRole('link', {
    name: 'Retirar la elección',
  })
  expect(withdraw).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/se-busca/7/respuestas/1/retirar`,
  )
})

it('does not offer to choose the reply already chosen', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  render(<Page />)

  await screen.findByRole('link', { name: 'Retirar la elección' })
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(choose).not.toBeInTheDocument()
})

it('says choosing another reply withdraws the choice of the first', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '2' }
  render(<Page />)

  const said = await screen.findByText(
    'Al elegirla, retiramos tu elección de la otra respuesta y se lo decimos por correo.',
  )
  expect(said).toBeInTheDocument()
})

it('does not offer to withdraw the choice to whoever may not', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  withoutWithdrawing()
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const withdraw = screen.queryByRole('link', { name: 'Retirar la elección' })
  expect(withdraw).not.toBeInTheDocument()
})

it('does not offer to withdraw the choice from a reply that is not the chosen one', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '2' }
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 1×15, a 4 Ω',
  })
  const withdraw = screen.queryByRole('link', { name: 'Retirar la elección' })
  expect(withdraw).not.toBeInTheDocument()
})
