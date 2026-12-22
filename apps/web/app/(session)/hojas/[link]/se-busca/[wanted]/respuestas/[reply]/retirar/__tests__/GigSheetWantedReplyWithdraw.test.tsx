import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickWithdraw } from './helpers'
import { linkMock } from './mocks'

function withWithdrawing() {
  server.use(
    http.delete(`${API_BASE}/gig-sheets/:link/wanted/:wanted/choice`, () =>
      HttpResponse.json({}),
    ),
  )
}

function withWithdrawingFailing() {
  server.use(
    http.delete(`${API_BASE}/gig-sheets/:link/wanted/:wanted/choice`, () =>
      HttpResponse.json({ code: 'email_not_sent' }, { status: 503 }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
})

it('asks whether to withdraw the choice', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: '¿Retirar la elección?',
  })
  expect(title).toBeInTheDocument()
})

it('says what withdrawing the choice does', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Le avisaremos por correo de que ya no hace falta su pantalla de bajo, y el enlace que le llegó dejará de valer. Después podrás elegir otra respuesta.',
  )
  expect(said).toBeInTheDocument()
})

it('goes back to the reply without withdrawing anything', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', {
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  expect(back).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/se-busca/7/respuestas/1`,
  )
})

it('puts the focus on the title when it opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: '¿Retirar la elección?',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('withdraws the choice and goes back to the reply, which says so', async () => {
  withWithdrawing()
  render(<Page />)

  await clickWithdraw()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7/respuestas/1?eleccion=retirada`,
    )
  })
})

it('says it could not withdraw the choice when it fails', async () => {
  withWithdrawingFailing()
  render(<Page />)

  await clickWithdraw()

  const notice = await screen.findByText(
    'No se ha podido retirar la elección. Vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})
