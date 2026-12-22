import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeDeadline = async (day: string) => {
  const user = userEvent.setup()
  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  await user.clear(deadlineField)
  await user.type(deadlineField, day)
}

export const clearDeadline = async () => {
  const user = userEvent.setup()
  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  await user.clear(deadlineField)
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
  await user.clear(playedWithField)
  await user.type(playedWithField, text)
}

export const clickSave = async () => {
  const user = userEvent.setup()
  const saveButton = await screen.findByRole('button', {
    name: /^guardar$/i,
  })
  await user.click(saveButton)
}

export const clickWhileSaving = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const clickBackToTheWanted = async () => {
  const user = userEvent.setup()
  const backLink = await screen.findByRole('link', {
    name: /pantalla de bajo/i,
  })
  await user.click(backLink)
}
