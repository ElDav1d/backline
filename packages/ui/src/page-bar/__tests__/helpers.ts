import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export const clickLink = async (name: string) => {
  const user = userEvent.setup()
  const link = screen.getByRole('link', { name })
  await user.click(link)
}
