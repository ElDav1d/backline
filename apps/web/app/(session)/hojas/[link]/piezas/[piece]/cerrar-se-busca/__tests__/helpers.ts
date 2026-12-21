import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickClose = async () => {
  const user = userEvent.setup()
  const closeButton = await screen.findByRole('button', {
    name: /^cerrar el «se busca»$/i,
  })
  await user.click(closeButton)
}

export const clickWhileClosing = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const clickBackToThePiece = async () => {
  const user = userEvent.setup()
  const backLink = await screen.findByRole('link', { name: /bass cabinet/i })
  await user.click(backLink)
}
