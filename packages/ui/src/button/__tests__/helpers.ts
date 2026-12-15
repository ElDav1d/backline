import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const clickSave = async () => {
  const user = userEvent.setup()
  const saveButton = screen.getByRole('button', { name: /guardar|guardando/i })
  await user.click(saveButton)
}

export const pressEnterOnSave = async () => {
  const user = userEvent.setup()
  await user.tab()
  await user.keyboard('{Enter}')
}

export const pressSpaceOnSave = async () => {
  const user = userEvent.setup()
  await user.tab()
  await user.keyboard(' ')
}
