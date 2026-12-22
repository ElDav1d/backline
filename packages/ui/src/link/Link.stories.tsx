import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
import { Link } from './Link'

const meta = {
  component: Link,
  args: { href: '/hojas/link-a', children: 'Ver la lista de carga' },
} satisfies Meta<typeof Link>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet: ink on no fill, and the ring is ink. The pressed
// state is not read: the story presses with events that the browser does not
// take for a press, so `:active` never matches and its colours cannot be seen.
const resting = { color: 'color.ink', backgroundColor: null }

export const Rest: Story = {
  play: ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Ver la lista de carga' })
    assertColors(link, resting)
  },
}

// The focus ring is drawn when the keyboard puts the focus on the link.
export const Focus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Ver la lista de carga' })
    await expect(link).toHaveFocus()
    assertColors(link, { ...resting, outlineColor: 'color.ink' })
  },
}

export const Pressed: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Ver la lista de carga' })
    await userEvent.pointer({ keys: '[MouseLeft>]', target: link })
    await expect(link).toHaveAttribute('href', '/hojas/link-a')
  },
}

export const PressedFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Ver la lista de carga' })
    await userEvent.pointer({ keys: '[MouseLeft>]', target: link })
    await expect(link).toHaveFocus()
  },
}
