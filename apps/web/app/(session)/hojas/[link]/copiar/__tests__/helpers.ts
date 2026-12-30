import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeIn = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  await user.type(field, text)
}

export const typeDay = async (day: string) => {
  const user = userEvent.setup()
  const dayField = await screen.findByLabelText(/día del concierto/i)
  await user.type(dayField, day)
}

export const typeTime = async (label: RegExp, time: string) => {
  const user = userEvent.setup()
  const timeField = await screen.findByLabelText(label)
  await user.type(timeField, time)
}

export const clickCopy = async () => {
  const user = userEvent.setup()
  const copyButton = await screen.findByRole('button', {
    name: /^copiar la hoja$/i,
  })
  await user.click(copyButton)
}

export const clickWhileCopying = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const pressEnterIn = async (label: RegExp) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  field.focus()
  await user.keyboard('{Enter}')
}
