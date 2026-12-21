import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

// Writes over what the field already had.
export const replaceIn = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  await user.clear(field)
  if (text !== '') await user.type(field, text)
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

export const clickPublishWanted = async () => {
  const user = userEvent.setup()
  const publishLink = await screen.findByRole('link', {
    name: /publicar un «se busca»/i,
  })
  await user.click(publishLink)
}
