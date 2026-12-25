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

export const clickCreate = async () => {
  const user = userEvent.setup()
  const createButton = await screen.findByRole('button', {
    name: /^añadir un concierto$/i,
  })
  await user.click(createButton)
}

export const clickWhileCreating = async (button: HTMLElement) => {
  const user = userEvent.setup()
  await user.click(button)
}

export const pressEnterIn = async (label: RegExp) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  field.focus()
  await user.keyboard('{Enter}')
}

export const clickAddBand = async () => {
  const user = userEvent.setup()
  const addBandButton = await screen.findByRole('button', {
    name: /añadir otra banda/i,
  })
  await user.click(addBandButton)
}

export const clickPrivacyLink = async () => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  await user.click(link)
}
