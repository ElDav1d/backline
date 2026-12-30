import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickCancel = async () => {
  const user = userEvent.setup()
  const cancel = await screen.findByRole('button', {
    name: 'Cancelar el trato',
  })
  await user.click(cancel)
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })
  await user.click(tryAgain)
}
