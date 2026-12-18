import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const clickButton = async (name: string) => {
  const user = userEvent.setup()
  const button = screen.getByRole('button', { name })
  await user.click(button)
}

export const pressKeyOnButton = async (name: string, key: string) => {
  const user = userEvent.setup()
  const button = screen.getByRole('button', { name })
  button.focus()
  await user.keyboard(key)
}
