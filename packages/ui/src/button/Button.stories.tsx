import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Button } from './Button'

const meta = { component: Button } satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

const primary = {
  variant: 'primary',
  type: 'button',
  waiting: false,
  waitingLabel: 'Enviando…',
  children: 'Enviar',
} as const

const danger = {
  variant: 'danger',
  type: 'button',
  waiting: false,
  waitingLabel: 'Cerrando…',
  children: 'Cerrar el «se busca»',
} as const

const secondary = {
  variant: 'secondary',
  onPress: fn(),
  children: 'Añadir otra banda',
} as const

// The focus ring is drawn when the keyboard puts the focus on the button: a
// press with the mouse would not draw it.
export const PrimaryRest: Story = { args: primary }

export const PrimaryFocus: Story = {
  args: primary,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviar' })
    await expect(button).toHaveFocus()
  },
}

export const PrimaryWaiting: Story = { args: { ...primary, waiting: true } }

export const PrimaryWaitingFocus: Story = {
  args: { ...primary, waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    await expect(button).toHaveFocus()
  },
}

export const SecondaryRest: Story = {
  args: secondary,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Añadir otra banda' })
    await userEvent.click(button)
    await expect(secondary.onPress).toHaveBeenCalledOnce()
    button.blur()
  },
}

export const SecondaryFocus: Story = {
  args: secondary,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Añadir otra banda' })
    await expect(button).toHaveFocus()
  },
}

export const SecondaryWaiting: Story = {
  args: { ...secondary, waiting: true, waitingLabel: 'Enviando…' },
}

export const SecondaryWaitingFocus: Story = {
  args: { ...secondary, waiting: true, waitingLabel: 'Enviando…' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    await expect(button).toHaveFocus()
  },
}

export const DangerRest: Story = { args: danger }

export const DangerFocus: Story = {
  args: danger,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Cerrar el «se busca»' })
    await expect(button).toHaveFocus()
  },
}

export const DangerWaiting: Story = { args: { ...danger, waiting: true } }

export const DangerWaitingFocus: Story = {
  args: { ...danger, waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Cerrando…' })
    await expect(button).toHaveFocus()
  },
}
