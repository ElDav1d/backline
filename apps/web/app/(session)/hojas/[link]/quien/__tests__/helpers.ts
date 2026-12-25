import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const typeIn = async (label: RegExp, text: string) => {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name: label })
  await user.type(field, text)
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

export const clickPrivacyLink = async () => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  await user.click(link)
}
