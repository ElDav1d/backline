import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeDelivery = async (time: string) => {
  const user = userEvent.setup()
  const field = await screen.findByLabelText('Entrega a las')
  await user.clear(field)
  await user.type(field, time)
}

export const typePickup = async (time: string) => {
  const user = userEvent.setup()
  const field = await screen.findByLabelText('Recogida a las')
  await user.type(field, time)
}

export const typeReconfirmUntil = async (day: string) => {
  const user = userEvent.setup()
  const field = await screen.findByLabelText('Reconfirmar hasta el')
  await user.type(field, day)
}

export const clickSet = async () => {
  const user = userEvent.setup()
  const set = await screen.findByRole('button', { name: 'Fijar los horarios' })
  await user.click(set)
}

export const clickChange = async () => {
  const user = userEvent.setup()
  const change = await screen.findByRole('button', {
    name: 'Cambiar los horarios',
  })
  await user.click(change)
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })
  await user.click(tryAgain)
}
