import { fireEvent, screen } from '@testing-library/react'

// A field of the system takes its whole value at once, as the picker of the
// phone gives it.
export const pickInField = (name: string, value: string) => {
  const field = screen.getByLabelText(name)
  fireEvent.change(field, { target: { value } })
}
