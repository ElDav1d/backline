import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /volver a intentarlo/i,
  })
  await user.click(tryAgainButton)
}

export const clickChooseWhatFits = async () => {
  const user = userEvent.setup()
  const action = await screen.findByRole('link', {
    name: /^decir qué nos vale$/i,
  })
  await user.click(action)
}

export const clickLink = async (name: string) => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', { name })
  await user.click(link)
}

export const pressShiftTab = async () => {
  const user = userEvent.setup()
  await user.tab({ shift: true })
}

export const pressEnter = async () => {
  const user = userEvent.setup()
  await user.keyboard('{Enter}')
}
