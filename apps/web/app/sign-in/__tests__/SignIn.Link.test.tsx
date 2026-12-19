import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import { SignInScreen } from '../SignInScreen'
import { clickEnter, clickSend, typeEmail } from './helpers'
import { emailMock, linkExpiredMock } from './mocks'

function withLinkPending() {
  server.use(
    http.post(`${API_BASE}/sign-in/link`, async () => {
      await delay('infinite')
      return new HttpResponse(null, { status: 204 })
    }),
  )
}

function withExpiredLink() {
  server.use(
    http.post(`${API_BASE}/sign-in/link`, () =>
      HttpResponse.json(linkExpiredMock, { status: 400 }),
    ),
  )
}

it('asks for one tap before using the link', async () => {
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<SignInScreen />)

  const title = await screen.findByRole('heading', { level: 1, name: 'Entrar' })
  expect(title).toBeInTheDocument()
  const enterButton = screen.getByRole('button', { name: /^entrar$/i })
  expect(enterButton).toBeInTheDocument()
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('goes to the start once the link is used', async () => {
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<SignInScreen />)

  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes back to what the person was doing, even from the page the email opened', async () => {
  navigation.searchParams = new URLSearchParams('volver=/hojas/nueva')
  const { unmount } = render(<SignInScreen />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  unmount()
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<SignInScreen />)

  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/hojas/nueva')
  })
})

it('says the link no longer works and offers to ask for another', async () => {
  withExpiredLink()
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<SignInScreen />)

  await clickEnter()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'El enlace ya no vale',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
  const messages = screen
    .getAllByRole('status')
    .map((status) => status.textContent)
  expect(messages).toContain(
    'Han pasado más de 10 minutos o ya se usó. Pide otro.',
  )
  const askAnother = screen.getByRole('link', { name: 'Pedir otro enlace' })
  expect(askAnother).toHaveAttribute('href', '/sign-in')
  const enterButton = screen.queryByRole('button', { name: /entrar/i })
  expect(enterButton).not.toBeInTheDocument()
})

it('says it is entering while the link is used', async () => {
  withLinkPending()
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<SignInScreen />)

  await clickEnter()

  const enteringButton = await screen.findByRole('button', {
    name: 'Entrando…',
  })
  expect(enteringButton).toHaveAttribute('aria-disabled', 'true')
})
