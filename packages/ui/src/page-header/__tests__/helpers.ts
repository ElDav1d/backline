import userEvent from '@testing-library/user-event'

export const tabToBrand = async () => {
  const user = userEvent.setup()
  await user.tab()
}
