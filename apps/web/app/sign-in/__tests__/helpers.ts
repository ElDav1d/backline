import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeEmail = async (text: string) => {
  const user = userEvent.setup()
  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  await user.type(emailField, text)
}

export const pressEnterInEmail = async () => {
  const user = userEvent.setup()
  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  emailField.focus()
  await user.keyboard('{Enter}')
}

export const clickSend = async () => {
  const user = userEvent.setup()
  const sendButton = await screen.findByRole('button', { name: /^enviar$/i })
  await user.click(sendButton)
}

export const typeCode = async (text: string) => {
  const user = userEvent.setup()
  const codeField = await screen.findByRole('textbox', {
    name: /código de 6 cifras/i,
  })
  await user.type(codeField, text)
}

export const pasteCode = async (text: string) => {
  const user = userEvent.setup()
  const codeField = await screen.findByRole('textbox', {
    name: /código de 6 cifras/i,
  })
  await user.click(codeField)
  await user.paste(text)
}

export const pressEnterInCode = async () => {
  const user = userEvent.setup()
  const codeField = await screen.findByRole('textbox', {
    name: /código de 6 cifras/i,
  })
  codeField.focus()
  await user.keyboard('{Enter}')
}

export const clickEnter = async () => {
  const user = userEvent.setup()
  const enterButton = await screen.findByRole('button', { name: /^entrar$/i })
  await user.click(enterButton)
}

export const clickSendAnother = async () => {
  const user = userEvent.setup()
  const sendAnotherButton = await screen.findByRole('button', {
    name: /enviar otro/i,
  })
  await user.click(sendAnotherButton)
}

export const clickBackToEmail = async () => {
  const user = userEvent.setup()
  const backLink = await screen.findByRole('link', { name: 'Identifícate' })
  await user.click(backLink)
}

export const clickButton = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const clickPrivacyLink = async () => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  await user.click(link)
}
