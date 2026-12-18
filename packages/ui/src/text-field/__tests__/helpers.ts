import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const typeInField = async (name: string, text: string) => {
  const user = userEvent.setup()
  const field = screen.getByRole('textbox', { name })
  await user.type(field, text)
}
