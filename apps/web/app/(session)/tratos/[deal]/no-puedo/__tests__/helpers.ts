import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickDecline = async () => {
  const user = userEvent.setup()
  const decline = await screen.findByRole('button', {
    name: 'No puedo llevarla',
  })
  await user.click(decline)
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })
  await user.click(tryAgain)
}
