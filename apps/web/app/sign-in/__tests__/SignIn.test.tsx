import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickSend, pressEnterInEmail, typeEmail } from './helpers'
import { emailMock } from './mocks'

function withStartFailing() {
  server.use(
    http.post(
      `${API_BASE}/sign-in`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withStartOffline() {
  server.use(http.post(`${API_BASE}/sign-in`, () => HttpResponse.error()))
}

function withStartPending() {
  server.use(
    http.post(`${API_BASE}/sign-in`, async () => {
      await delay('infinite')
      return new HttpResponse(null, { status: 204 })
    }),
  )
}

it('asks for the email under a title that has the focus when it opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Identifícate',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('tells the person to look at their email once it is sent', async () => {
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Mira tu correo',
  })
  expect(title).toBeInTheDocument()
  const sentTo = screen.getByText(emailMock)
  expect(sentTo).toBeInTheDocument()
})

it('sends with the Enter key', async () => {
  render(<Page />)

  await typeEmail(emailMock)
  await pressEnterInEmail()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Mira tu correo',
  })
  expect(title).toBeInTheDocument()
})

it('says next to the field how to fix an email that is missing something', async () => {
  render(<Page />)

  await typeEmail('ana')
  await clickSend()

  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  await waitFor(() => {
    expect(emailField).toBeInvalid()
  })
  expect(emailField).toHaveAccessibleDescription(
    'A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
  )
  expect(emailField).toHaveValue('ana')
  expect(emailField).toHaveFocus()
})

it('says the email could not be sent and keeps what was written', async () => {
  withStartFailing()
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  await waitFor(() => {
    const messages = screen
      .getAllByRole('alert')
      .map((alert) => alert.textContent)
    expect(messages).toContain(
      'No hemos podido enviarte el correo. Lo escrito sigue aquí: vuelve a intentarlo.',
    )
  })
  const emailField = screen.getByRole('textbox', { name: /tu correo/i })
  expect(emailField).toHaveValue(emailMock)
  const sendButton = screen.getByRole('button', { name: /^enviar$/i })
  expect(sendButton).not.toHaveAttribute('aria-disabled', 'true')
})

it('says the email could not be sent when there is no connection', async () => {
  withStartOffline()
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  const notice = await screen.findByText(
    'No hemos podido enviarte el correo. Lo escrito sigue aquí: vuelve a intentarlo.',
  )
  expect(notice).toBeVisible()
  const emailField = screen.getByRole('textbox', { name: /tu correo/i })
  expect(emailField).toHaveValue(emailMock)
})

it('says it is sending while the email goes', async () => {
  withStartPending()
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  const sendingButton = await screen.findByRole('button', {
    name: 'Enviando…',
  })
  expect(sendingButton).toHaveAttribute('aria-disabled', 'true')
})

it('says it is taking longer than usual when the answer is slow', async () => {
  withStartPending()
  vi.useFakeTimers({ shouldAdvanceTime: true })
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()
  await vi.advanceTimersByTimeAsync(5000)

  await waitFor(() => {
    const messages = screen
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(messages).toContain(
      'Está tardando más de lo normal. Puede llevar un minuto: no tienes que hacer nada.',
    )
  })
  vi.useRealTimers()
})

it('does not say it is slow before the wait has gone on', async () => {
  withStartPending()
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  const sendingButton = await screen.findByRole('button', {
    name: 'Enviando…',
  })
  expect(sendingButton).toBeInTheDocument()
  const slowNotice = screen.queryByText(/está tardando más de lo normal/i)
  expect(slowNotice).not.toBeInTheDocument()
})

it('offers to go back to creating the gig sheet when that is what the person was doing', async () => {
  navigation.searchParams = new URLSearchParams('volver=/hojas/nueva')
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Añadir un concierto' })
  expect(back).toHaveAttribute('href', '/hojas/nueva')
})

it('goes back to creating the gig sheet without the mark that says the person identified themselves', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=/hojas/nueva?identificado=1',
  )
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Añadir un concierto' })
  expect(back).toHaveAttribute('href', '/hojas/nueva')
})

it.each([null, 'volver=/otra/pantalla', 'volver=/hojas/nueva/otra'])(
  'has no link back in the email step when it does not know what was being done: %s',
  async (query) => {
    navigation.searchParams = new URLSearchParams(query ?? '')
    render(<Page />)

    await screen.findByRole('heading', { level: 1, name: 'Identifícate' })
    const links = screen.queryAllByRole('link', {
      name: /volver|añadir un concierto/i,
    })
    expect(links).toHaveLength(0)
  },
)

it('does not write in the screen the name an address brings', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=/hojas/nueva&de=Pulsa aquí para cobrar',
  )
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Identifícate' })
  const invented = screen.queryByText(/pulsa aquí para cobrar/i)
  expect(invented).not.toBeInTheDocument()
})

it('does not take as an email one with more written after a space', async () => {
  render(<Page />)

  await typeEmail('ana@correo.es más')
  await clickSend()

  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  await waitFor(() => {
    expect(emailField).toBeInvalid()
  })
  expect(emailField).toHaveValue('ana@correo.es más')
})

it('does not take as an email one with more written before a space', async () => {
  render(<Page />)

  await typeEmail('mi correo ana@correo.es')
  await clickSend()

  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  await waitFor(() => {
    expect(emailField).toBeInvalid()
  })
  expect(emailField).toHaveValue('mi correo ana@correo.es')
})

it('ignores the spaces around an address when it is sent', async () => {
  render(<Page />)

  await typeEmail('  ana@correo.es ')
  await clickSend()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Mira tu correo',
  })
  expect(title).toBeInTheDocument()
})
