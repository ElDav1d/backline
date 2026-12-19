import userEvent from '@testing-library/user-event'
import { screen, within } from '@/testing/render'

export const clickSave = async () => {
  const user = userEvent.setup()
  const saveButton = await screen.findByRole('button', { name: /^guardar$/i })
  await user.click(saveButton)
}

// Marks an option in the group of a piece.
export const markOption = async (piece: RegExp, option: RegExp) => {
  const user = userEvent.setup()
  const group = await screen.findByRole('group', { name: piece })
  const radio = within(group).getByRole('radio', { name: option })
  await user.click(radio)
}
