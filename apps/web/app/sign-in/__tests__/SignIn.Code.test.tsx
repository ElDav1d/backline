import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickBackToEmail,
  clickButton,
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

function withIncompleteCode() {
  server.use(
    http.post(`${API_BASE}/sign-in/code`, () =>
      HttpResponse.json({ code: 'validation_failed' }, { status: 422 }),
    ),
  )
}

function withCodeOffline() {
  server.use(http.post(`${API_BASE}/sign-in/code`, () => HttpResponse.error()))
}

function withCodePending() {
  const asked = { count: 0 }
  server.use(
    http.post(`${API_BASE}/sign-in/code`, async () => {
      asked.count += 1
      await delay('infinite')
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return asked
}

function withTooManyCodesAsked() {
  server.use(
    http.post(`${API_BASE}/sign-in`, () =>
      HttpResponse.json({ code: 'too_many_requests' }, { status: 429 }),
    ),
  )
}

function withAnotherCodePending() {
  const asked = { count: 0 }
  server.use(
    http.post(`${API_BASE}/sign-in`, async () => {
      asked.count += 1
      await delay('infinite')
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return asked
}

async function openCodeStep() {
  render(<Page />)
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

it('says next to the field that digits are missing, not that the connection failed', async () => {
  withIncompleteCode()
  await openCodeStep()

  await typeCode('4820')
  await clickEnter()

  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  await waitFor(() => {
    expect(codeField).toBeInvalid()
  })
  expect(codeField).toHaveAccessibleDescription(
    'Faltan cifras: el código tiene 6.',
  )
  expect(codeField).toHaveValue('4820')
  expect(codeField).toHaveFocus()
  const notice = screen.queryByText(/no se ha podido entrar/i)
  expect(notice).not.toBeInTheDocument()
})

it('says the connection failed and keeps the code when entering has no connection', async () => {
  withCodeOffline()
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const notice = await screen.findByText(
    'No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.',
  )
  await waitFor(() => {
    expect(document.activeElement).toContainElement(notice)
  })
  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  expect(codeField).toHaveValue(codeMock)
  const enterButton = screen.getByRole('button', { name: 'Entrar' })
  expect(enterButton).not.toHaveAttribute('aria-disabled', 'true')
})

it('locks the screen once the attempts are spent', async () => {
  withTooManyAttempts()
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Demasiados intentos',
  })
  const message = screen.getByText(
    'Todo el mundo tiene su mal día. Prueba mañana, ¡nos vemos!',
  )
  expect(message).toBeInTheDocument()
  const field = screen.queryByRole('textbox')
  expect(field).not.toBeInTheDocument()
  const button = screen.queryByRole('button')
  expect(button).not.toBeInTheDocument()
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('says another code could not be sent, also when too many were asked for', async () => {
  await openCodeStep()
  withTooManyCodesAsked()
  await typeCode(codeMock)

  await clickSendAnother()

  const notice = await screen.findByText(
    'No hemos podido enviarte otro código. Vuelve a intentarlo más tarde.',
  )
  expect(notice).toBeVisible()
  const codeField = screen.getByRole('textbox', { name: /código de 6 cifras/i })
  expect(codeField).toHaveValue(codeMock)
})

it('asks to enter only once when «Entrar» is pressed twice while it goes', async () => {
  await openCodeStep()
  const asked = withCodePending()
  await typeCode(codeMock)

  await clickEnter()
  const waiting = await screen.findByRole('button', { name: 'Entrando…' })
  expect(waiting).toHaveAttribute('aria-disabled', 'true')
  await clickButton(waiting)

  expect(asked.count).toBe(1)
})

it('asks for one code only when «Enviar otro» is pressed twice while it goes', async () => {
  await openCodeStep()
  const asked = withAnotherCodePending()

  await clickSendAnother()
  const waiting = await screen.findByRole('button', { name: 'Enviando…' })
  expect(waiting).toHaveAttribute('aria-disabled', 'true')
  await clickButton(waiting)

  expect(asked.count).toBe(1)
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

it('puts the main action before the secondary one, both in the bar', async () => {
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
  const { unmount } = render(<Page />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  unmount()

  render(<Page />)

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
  const { unmount } = render(<Page />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  await clickBackToEmail()
  unmount()

  render(<Page />)

  const emailTitle = await screen.findByRole('heading', {
    level: 1,
    name: 'Identifícate',
  })
  expect(emailTitle).toBeInTheDocument()
})

it('goes to the start when what the person was doing is on another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=https://example.test/hojas/nueva',
  )
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing is not an address', async () => {
  navigation.searchParams = new URLSearchParams('volver=http://')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing would be read as another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/.//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes back to what the person was doing with its query, as it was', async () => {
  navigation.searchParams = new URLSearchParams('volver=/hojas/nueva?paso=2')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/hojas/nueva?paso=2')
  })
})

it('goes to the start when what the person was doing is written without a scheme for another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a tab', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\t/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a line break', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\n/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a carriage return', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\r/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing goes up a folder to another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/..//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing goes up a folder, written with percent signs, to another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=/%252e%252e//example.test/',
  )
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('stays in this web when what the person was doing carries a tab written with a percent sign', async () => {
  navigation.searchParams = new URLSearchParams('volver=/%2509/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/%09/example.test/')
  })
})

it('stays in this web when what the person was doing carries a line break written with a percent sign', async () => {
  navigation.searchParams = new URLSearchParams('volver=/%250a/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/%0a/example.test/')
  })
})

it('asks again from the start, not from another site, when what the person was doing is on another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=https://example.test/hojas/nueva',
  )
  await openCodeStep()

  const back = await screen.findByRole('link', { name: 'Identifícate' })
  expect(back).toHaveAttribute('href', '/sign-in?volver=%2F')
})

it('asks again from the start when what the person was doing would be read as another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/.//example.test/')
  await openCodeStep()

  const back = await screen.findByRole('link', { name: 'Identifícate' })
  expect(back).toHaveAttribute('href', '/sign-in?volver=%2F')
})
