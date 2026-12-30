import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickShare = async () => {
  const user = userEvent.setup()
  const shareButton = await screen.findByRole('button', {
    name: /^compartir el enlace$/i,
  })
  await user.click(shareButton)
}

export const pressShareWithTheKeyboard = async () => {
  const user = userEvent.setup()
  const shareButton = await screen.findByRole('button', {
    name: /^compartir el enlace$/i,
  })
  shareButton.focus()
  await user.keyboard('{Enter}')
}

export const clickShareMessage = async () => {
  const user = userEvent.setup()
  const shareButton = await screen.findByRole('button', {
    name: /^compartir el mensaje$/i,
  })
  await user.click(shareButton)
}

export const pressShareMessageWithTheKeyboard = async () => {
  const user = userEvent.setup()
  const shareButton = await screen.findByRole('button', {
    name: /^compartir el mensaje$/i,
  })
  shareButton.focus()
  await user.keyboard('{Enter}')
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /^volver a intentarlo$/i,
  })
  await user.click(tryAgainButton)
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
