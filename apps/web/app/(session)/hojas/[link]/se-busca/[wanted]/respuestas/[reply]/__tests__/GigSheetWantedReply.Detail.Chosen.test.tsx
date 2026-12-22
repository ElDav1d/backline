import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { chosenRepliesMock, contactSheetMock, linkMock } from './mocks'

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
