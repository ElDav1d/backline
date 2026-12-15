import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Link } from './Link.tsx'

const meta = {
  component: Link,
  args: { href: '#entrar', children: 'Volver a entrar' },
} satisfies Meta<typeof Link>

export default meta

type Story = StoryObj<typeof meta>

export const Rest: Story = {}

export const Focus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(
      canvas.getByRole('link', { name: 'Volver a entrar' }),
    ).toHaveFocus()
  },
}

export const Pressed: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Volver a entrar' })

    // A story cannot hold `:active` (its events are synthetic), so it sets the
    // attribute that the CSS pairs with it.
    link.dataset.pressed = ''

    await expect(link).toHaveAttribute('data-pressed')
  },
}

export const PressedFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Volver a entrar' })

    await userEvent.tab()
    // See `Pressed`: the attribute stands for `:active`.
    link.dataset.pressed = ''

    await expect(link).toHaveFocus()
  },
}
