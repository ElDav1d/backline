import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import { SignInScreen } from '../SignInScreen'
import {
  clickBackToEmail,
  clickEnter,
  clickSend,
  clickSendAnother,
  pasteCode,
  pressEnterInCode,
  typeCode,
  typeEmail,
} from './helpers'
import { codeExpiredMock, codeMock, emailMock, wrongCodeMock } from './mocks'

function withWrongCode(attemptsLeft: number = wrongCodeMock.attempts_left) {
  server.use(
    http.post(`${API_BASE}/sign-in/code`, () =>
      HttpResponse.json(
        { ...wrongCodeMock, attempts_left: attemptsLeft },
        { status: 400 },
      ),
    ),
  )
}

function withExpiredCode() {
  server.use(
    http.post(`${API_BASE}/sign-in/code`, () =>
      HttpResponse.json(codeExpiredMock, { status: 400 }),
    ),
  )
}

function withTooManyAttempts() {
  server.use(
    http.post(`${API_BASE}/sign-in/code`, () =>
      HttpResponse.json({ code: 'too_many_requests' }, { status: 429 }),
    ),
  )
}

async function openCodeStep() {
  render(<SignInScreen />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
}

it('moves the focus to the title of the code step', async () => {
  await openCodeStep()

  const title = screen.getByRole('heading', { level: 1 })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('goes to the start once the code is right', async () => {
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('enters with the Enter key', async () => {
  await openCodeStep()

  await typeCode(codeMock)
  await pressEnterInCode()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('accepts a pasted code', async () => {
  await openCodeStep()

  await pasteCode(codeMock)

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  expect(codeField).toHaveValue(codeMock)
})

it('accepts a pasted code with spaces inside', async () => {
  await openCodeStep()

  await pasteCode('123 456')

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  expect(codeField).toHaveValue('123456')
})

it('goes back to what the person was doing once it is signed in', async () => {
  navigation.searchParams = new URLSearchParams('volver=/hojas/nueva')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/hojas/nueva')
  })
})

it('says next to the field that the code is not right and keeps it', async () => {
  withWrongCode()
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toBeInvalid()
  })
  expect(codeField).toHaveAccessibleDescription(
    'Ese código no es. Míralo otra vez en el correo: te quedan 2 intentos.',
  )
  expect(codeField).toHaveValue(codeMock)
  expect(codeField).toHaveFocus()
})

it('says «te queda 1 intento» in the singular when one attempt is left', async () => {
  withWrongCode(1)
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toHaveAccessibleDescription(
      'Ese código no es. Míralo otra vez en el correo: te queda 1 intento.',
    )
  })
})

it('says how to ask for another code when the last attempt is spent', async () => {
  withWrongCode(0)
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toHaveAccessibleDescription(
      'Ese código ya no vale. Pide otro con «Enviar otro».',
    )
  })
})

it('says next to the field how to ask for another code when it has expired', async () => {
  withExpiredCode()
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toBeInvalid()
  })
  expect(codeField).toHaveAccessibleDescription(
    'Ese código ya no vale. Pide otro con «Enviar otro».',
  )
})

it('says the same when the attempts are used up', async () => {
  withTooManyAttempts()
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toHaveAccessibleDescription(
      'Ese código ya no vale. Pide otro con «Enviar otro».',
    )
  })
})

it('says another code was sent and empties the field', async () => {
  await openCodeStep()
  await typeCode(codeMock)

  await clickSendAnother()

  await waitFor(() => {
    const messages = screen
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(messages).toContain(
      'Te hemos enviado otro código. El anterior ya no vale.',
    )
  })
  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  expect(codeField).toHaveValue('')
})

it('puts the main action before the secondary one', async () => {
  await openCodeStep()

  const names = screen
    .getAllByRole('button')
    .map((button) => button.textContent)
  expect(names).toEqual(['Entrar', 'Enviar otro'])
})

it('goes back to ask for the email with a link', async () => {
  await openCodeStep()

  const back = screen.getByRole('link', { name: 'Identifícate' })
  expect(back).toHaveAttribute('href', '/sign-in')
})

it('comes back to the code step, with the email, after leaving to the mail app', async () => {
  const { unmount } = render(<SignInScreen />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  unmount()

  render(<SignInScreen />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Mira tu correo',
  })
  const sentTo = screen.getByText(emailMock)
  expect(title).toBeInTheDocument()
  expect(sentTo).toBeInTheDocument()
})

it('goes back to the email step from the code step and lets the person write another', async () => {
  await openCodeStep()

  await clickBackToEmail()

  await screen.findByRole('heading', { level: 1, name: 'Identifícate' })
  await typeEmail('otra@correo.es')
  const emailField = screen.getByRole('textbox', { name: /tu correo/i })
  expect(emailField).toHaveValue('otra@correo.es')
})

it('forgets the saved code step when it goes back to the email step', async () => {
  const { unmount } = render(<SignInScreen />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  await clickBackToEmail()
  unmount()

  render(<SignInScreen />)

  const emailTitle = await screen.findByRole('heading', {
    level: 1,
    name: 'Identifícate',
  })
  expect(emailTitle).toBeInTheDocument()
})
