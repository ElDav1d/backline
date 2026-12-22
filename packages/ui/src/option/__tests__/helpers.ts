import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const pressOption = async (role: 'radio' | 'checkbox', name: string) => {
  const user = userEvent.setup()
  const option = screen.getByRole(role, { name })
  await user.click(option)
}

export const tabTo = async (role: 'radio' | 'checkbox', name: string) => {
  const user = userEvent.setup()
  await user.tab()
  const option = screen.getByRole(role, { name })
  return option
}

export const pressArrowDown = async () => {
  const user = userEvent.setup()
  await user.keyboard('{ArrowDown}')
}
