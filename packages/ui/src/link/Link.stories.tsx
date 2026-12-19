import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Link } from './Link'

const meta = {
  component: Link,
  args: { href: '/hojas/link-a', children: 'Ver la lista de carga' },
} satisfies Meta<typeof Link>

export default meta

type Story = StoryObj<typeof meta>

export const Rest: Story = {}

// The focus ring is drawn when the keyboard puts the focus on the link.
export const Focus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Ver la lista de carga' })
    await expect(link).toHaveFocus()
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
