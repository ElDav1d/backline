import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const fillName = async (name: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: 'Tu nombre' })
  await user.type(field, name)
}

export const fillPhone = async (phone: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: 'Tu teléfono' })
  await user.type(field, phone)
}

export const clickAccept = async () => {
  const user = userEvent.setup()
  const accept = await screen.findByRole('button', { name: 'Aceptar el trato' })
  await user.click(accept)
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })
  await user.click(tryAgain)
}

export const clickReconfirm = async () => {
  const user = userEvent.setup()
  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  await user.click(reconfirm)
}
