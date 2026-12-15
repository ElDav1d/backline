import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Typing
export const typeInField = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = screen.getByRole('textbox', { name: label })
  await user.type(field, text)
}

export const pasteInField = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = screen.getByRole('textbox', { name: label })
  await user.click(field)
  await user.paste(text)
}

// Focus
export const tabToField = async () => {
  const user = userEvent.setup()
  await user.tab()
}
