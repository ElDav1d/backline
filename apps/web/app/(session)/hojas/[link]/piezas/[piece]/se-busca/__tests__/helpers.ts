import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeDeadline = async (day: string) => {
  const user = userEvent.setup()
  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  await user.clear(deadlineField)
  await user.type(deadlineField, day)
}

export const chooseOption = async (name: RegExp) => {
  const user = userEvent.setup()
  const option = await screen.findByRole('radio', { name })
  await user.click(option)
}

export const chooseWhoProvides = async (name: RegExp) => {
  const user = userEvent.setup()
  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  const option = await screen.findByRole('option', { name })
  await user.selectOptions(whoField, option)
}

export const typePlayedWith = async (text: string) => {
  const user = userEvent.setup()
  const playedWithField = await screen.findByRole('textbox', {
    name: /con qué se toca/i,
  })
  await user.type(playedWithField, text)
}

export const clickPublish = async () => {
  const user = userEvent.setup()
  const publishButton = await screen.findByRole('button', {
    name: /^publicar$/i,
  })
  await user.click(publishButton)
}

export const clickWhilePublishing = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const clickBackToThePiece = async () => {
  const user = userEvent.setup()
  const backLink = await screen.findByRole('link', { name: /bass cabinet/i })
  await user.click(backLink)
}
