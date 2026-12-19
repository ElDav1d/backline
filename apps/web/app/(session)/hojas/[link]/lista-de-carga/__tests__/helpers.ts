import userEvent from '@testing-library/user-event'
import { screen } from '@/testing/render'

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /volver a intentarlo/i,
  })
  await user.click(tryAgainButton)
}

export const viewBand = async (band: string) => {
  const user = userEvent.setup()
  const select = await screen.findByRole('combobox', { name: /de qué banda/i })
  await user.selectOptions(select, band)
}
