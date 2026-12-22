import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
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

// The colours of the sheet, «A qué token va cada propiedad»: the primary and
// every waiting button are filled with ink, the secondary has no fill, and the
// danger one is of its own colour in all its states. The ring is ink.
const filled = {
  color: 'color.surface',
  backgroundColor: 'color.ink',
  borderTopColor: 'color.ink',
}
const outlined = {
  color: 'color.ink',
  backgroundColor: null,
  borderTopColor: 'color.ink',
}
const dangerous = {
  color: 'color.on-danger',
  backgroundColor: 'color.danger-fill',
  borderTopColor: 'color.danger-fill',
}
const ring = { outlineColor: 'color.ink' }

const secondary = {
  variant: 'secondary',
  onPress: fn(),
  children: 'Añadir otra banda',
} as const

// The focus ring is drawn when the keyboard puts the focus on the button: a
// press with the mouse would not draw it.
export const PrimaryRest: Story = {
  args: primary,
  play: ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Enviar' })
    assertColors(button, filled)
  },
}

export const PrimaryFocus: Story = {
  args: primary,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviar' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...filled, ...ring })
  },
}

export const PrimaryWaiting: Story = {
  args: { ...primary, waiting: true },
  play: ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    assertColors(button, filled)
  },
}

export const PrimaryWaitingFocus: Story = {
  args: { ...primary, waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...filled, ...ring })
  },
}

export const SecondaryRest: Story = {
  args: secondary,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Añadir otra banda' })
    await userEvent.click(button)
    await expect(secondary.onPress).toHaveBeenCalledOnce()
    button.blur()
    assertColors(button, outlined)
  },
}

export const SecondaryFocus: Story = {
  args: secondary,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Añadir otra banda' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...outlined, ...ring })
  },
}

export const SecondaryWaiting: Story = {
  args: { ...secondary, waiting: true, waitingLabel: 'Enviando…' },
  play: ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    assertColors(button, filled)
  },
}

export const SecondaryWaitingFocus: Story = {
  args: { ...secondary, waiting: true, waitingLabel: 'Enviando…' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Enviando…' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...filled, ...ring })
  },
}

export const DangerRest: Story = {
  args: danger,
  play: ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Cerrar el «se busca»' })
    assertColors(button, dangerous)
  },
}

export const DangerFocus: Story = {
  args: danger,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Cerrar el «se busca»' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...dangerous, ...ring })
  },
}

export const DangerWaiting: Story = {
  args: { ...danger, waiting: true },
  play: ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Cerrando…' })
    assertColors(button, dangerous)
  },
}

export const DangerWaitingFocus: Story = {
  args: { ...danger, waiting: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Cerrando…' })
    await expect(button).toHaveFocus()
    assertColors(button, { ...dangerous, ...ring })
  },
}
