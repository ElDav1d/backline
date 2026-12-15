import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Button } from './Button.tsx'

const meta = {
  component: Button,
  args: { children: 'Guardar', waitingLabel: 'Guardando…', onPress: fn() },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const PrimaryRest: Story = {
  args: { variant: 'primary' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.click(button)

    await expect(args.onPress).toHaveBeenCalledOnce()
    // The story ends in the state it names: at rest, without the focus ring.
    button.blur()
  },
}

export const PrimaryFocus: Story = {
  args: { variant: 'primary' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(canvas.getByRole('button', { name: 'Guardar' })).toHaveFocus()
  },
}

export const PrimaryPressed: Story = {
  args: { variant: 'primary' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    // A story cannot hold `:active` (its events are synthetic), so it sets the
    // attribute that the CSS pairs with it.
    button.dataset.pressed = ''

    await expect(button).toHaveAttribute('data-pressed')
  },
}

export const PrimaryWaiting: Story = {
  args: { variant: 'primary', waiting: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Guardando…' })

    await expect(button).toHaveAttribute('aria-disabled', 'true')
  },
}

export const PrimaryPressedFocus: Story = {
  args: { variant: 'primary' },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.tab()
    // See `Pressed`: the attribute stands for `:active`.
    button.dataset.pressed = ''

    await expect(button).toHaveFocus()
  },
}

export const PrimaryWaitingFocus: Story = {
  args: { variant: 'primary', waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(
      canvas.getByRole('button', { name: 'Guardando…' }),
    ).toHaveFocus()
  },
}

export const SecondaryRest: Story = {
  args: { variant: 'secondary' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.click(button)

    await expect(args.onPress).toHaveBeenCalledOnce()
    // The story ends in the state it names: at rest, without the focus ring.
    button.blur()
  },
}

export const SecondaryFocus: Story = {
  args: { variant: 'secondary' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(canvas.getByRole('button', { name: 'Guardar' })).toHaveFocus()
  },
}

export const SecondaryPressed: Story = {
  args: { variant: 'secondary' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    // A story cannot hold `:active` (its events are synthetic), so it sets the
    // attribute that the CSS pairs with it.
    button.dataset.pressed = ''

    await expect(button).toHaveAttribute('data-pressed')
  },
}

export const SecondaryWaiting: Story = {
  args: { variant: 'secondary', waiting: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Guardando…' })

    await expect(button).toHaveAttribute('aria-disabled', 'true')
  },
}

export const SecondaryPressedFocus: Story = {
  args: { variant: 'secondary' },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.tab()
    // See `Pressed`: the attribute stands for `:active`.
    button.dataset.pressed = ''

    await expect(button).toHaveFocus()
  },
}

export const SecondaryWaitingFocus: Story = {
  args: { variant: 'secondary', waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(
      canvas.getByRole('button', { name: 'Guardando…' }),
    ).toHaveFocus()
  },
}
