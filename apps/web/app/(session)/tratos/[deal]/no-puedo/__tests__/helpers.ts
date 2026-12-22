import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickDecline = async () => {
  const user = userEvent.setup()
  const decline = await screen.findByRole('button', {
    name: 'No puedo llevarla',
  })
  await user.click(decline)
}
