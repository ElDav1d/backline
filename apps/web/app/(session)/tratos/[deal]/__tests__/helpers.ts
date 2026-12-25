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

export const moveBack = async () => {
  const user = userEvent.setup()
  await user.tab({ shift: true })
}

export const chooseOutcome = async (name: 'Sí, cumplió' | 'No, falló') => {
  const user = userEvent.setup()
  const option = await screen.findByRole('radio', { name })
  await user.click(option)
}

export const tickReason = async (name: string) => {
  const user = userEvent.setup()
  const reason = await screen.findByRole('checkbox', { name })
  await user.click(reason)
}

export const writeWhatHappened = async (text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', {
    name: 'Si quieres, cuenta qué pasó',
  })
  await user.type(field, text)
}

export const clickMark = async () => {
  const user = userEvent.setup()
  const mark = await screen.findByRole('button', {
    name: 'Marcar el resultado',
  })
  await user.click(mark)
}

export const clickPrivacyLink = async () => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  await user.click(link)
}
