import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /^volver a intentarlo$/i,
  })
  await user.click(tryAgainButton)
}

export const clickChoose = async () => {
  const user = userEvent.setup()
  const choose = await screen.findByRole('button', {
    name: 'Elegir esta respuesta',
  })
  await user.click(choose)
}
