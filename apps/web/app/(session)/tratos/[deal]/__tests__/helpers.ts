import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const fillName = async (name: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: 'Tu nombre' })
  await user.type(field, name)
}

export const fillPhone = async (phone: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: 'Tu teléfono' })
  await user.type(field, phone)
}

export const clickAccept = async () => {
  const user = userEvent.setup()
  const accept = await screen.findByRole('button', { name: 'Aceptar el trato' })
  await user.click(accept)
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })
  await user.click(tryAgain)
}

export const clickReconfirm = async () => {
  const user = userEvent.setup()
  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  await user.click(reconfirm)
}

export const moveBack = async () => {
  const user = userEvent.setup()
  await user.tab({ shift: true })
}

export const chooseOutcome = async (name: 'Sí, cumplió' | 'No, falló') => {
  const user = userEvent.setup()
  const option = await screen.findByRole('radio', { name })
  await user.click(option)
}

export const tickReason = async (name: string) => {
  const user = userEvent.setup()
  const reason = await screen.findByRole('checkbox', { name })
  await user.click(reason)
}

export const writeWhatHappened = async (text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', {
    name: 'Si quieres, cuenta qué pasó',
  })
  await user.type(field, text)
}

export const clickMark = async () => {
  const user = userEvent.setup()
  const mark = await screen.findByRole('button', {
    name: 'Marcar el resultado',
  })
  await user.click(mark)
}

export const clickShareMessage = async () => {
  const user = userEvent.setup()
  const share = await screen.findByRole('button', {
    name: 'Compartir el mensaje',
  })
  await user.click(share)
}

export const pressShareMessageWithTheKeyboard = async () => {
  const user = userEvent.setup()
  const share = await screen.findByRole('button', {
    name: 'Compartir el mensaje',
  })
  share.focus()
  await user.keyboard('{Enter}')
}

// Gives the page something to share with, as a phone does, and notes in `sent`
// what it was asked to share.
export const deviceShares = (sent: unknown[]) => {
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: (data: unknown) => {
      sent.push(data)
      return Promise.resolve()
    },
  })
}

export const deviceSharesNothing = () => {
  Reflect.deleteProperty(navigator, 'share')
}

// Work around jsdom not implementing matchMedia: the page asks it whether the
// device is handled with a mouse or a trackpad, or with a finger.
export const deviceIsAComputer = () => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: query.includes('pointer: fine') }),
  })
}

export const deviceIsAPhone = () => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: query.includes('pointer: coarse') }),
  })
}

export const deviceIsUnknown = () => {
  Reflect.deleteProperty(window, 'matchMedia')
}
