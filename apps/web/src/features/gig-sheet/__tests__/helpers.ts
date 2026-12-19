import userEvent from '@testing-library/user-event'
import { screen, within } from '@/testing/render'

export const typeIn = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  await user.type(field, text)
}

// Writes over what the field already had.
export const replaceIn = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  await user.clear(field)
  if (text !== '') await user.type(field, text)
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
    name: /^crear la hoja$/i,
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

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /volver a intentarlo/i,
  })
  await user.click(tryAgainButton)
}

export const chooseWhoProvides = async (option: RegExp) => {
  const user = userEvent.setup()
  const who = await screen.findByRole('combobox', { name: /quién la pone/i })
  const chosen = await screen.findByRole('option', { name: option })
  await user.selectOptions(who, chosen)
}

export const clickSave = async () => {
  const user = userEvent.setup()
  const saveButton = await screen.findByRole('button', { name: /^guardar$/i })
  await user.click(saveButton)
}

export const chooseBand = async (name: RegExp) => {
  const user = userEvent.setup()
  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  const chosen = await screen.findByRole('option', { name })
  await user.selectOptions(band, chosen)
}

export const clickSeeTheSheet = async () => {
  const user = userEvent.setup()
  const action = await screen.findByRole('button', { name: /^ver la hoja$/i })
  await user.click(action)
}

// Marks an option in the group of a piece.
export const markOption = async (piece: RegExp, option: RegExp) => {
  const user = userEvent.setup()
  const group = await screen.findByRole('group', { name: piece })
  const radio = within(group).getByRole('radio', { name: option })
  await user.click(radio)
}

export const clickChooseWhatFits = async () => {
  const user = userEvent.setup()
  const action = await screen.findByRole('link', {
    name: /^decir qué nos vale$/i,
  })
  await user.click(action)
}

export const viewBand = async (band: string) => {
  const user = userEvent.setup()
  const select = await screen.findByRole('combobox', { name: /de qué banda/i })
  await user.selectOptions(select, band)
}

export const clickLink = async (name: string) => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', { name })
  await user.click(link)
}
