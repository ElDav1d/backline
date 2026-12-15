import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Navigation
export const tabToBack = async () => {
  const user = userEvent.setup()
  await user.tab()
}

// Actions
export const pressActionWithKeyboard = async (name: RegExp) => {
  const user = userEvent.setup()
  const action = screen.getByRole('button', { name })
  action.focus()
  await user.keyboard('{Enter}')
}
