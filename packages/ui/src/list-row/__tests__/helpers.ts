import userEvent from '@testing-library/user-event'

export const pressEnterOnTheRow = async () => {
  const user = userEvent.setup()
  await user.tab()
  await user.keyboard('{Enter}')
}
