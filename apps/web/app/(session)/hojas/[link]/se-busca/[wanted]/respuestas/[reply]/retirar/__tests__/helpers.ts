import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickWithdraw = async () => {
  const user = userEvent.setup()
  const withdraw = await screen.findByRole('button', {
    name: 'Retirar la elección',
  })
  await user.click(withdraw)
}
