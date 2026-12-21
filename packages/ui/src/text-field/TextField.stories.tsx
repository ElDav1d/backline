import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { TextField } from './TextField'

const meta = {
  component: TextField,
  args: {
    label: 'Sala',
    value: '',
    onChange: fn(),
    placeholder: 'Por ejemplo, la sala de siempre',
  },
} satisfies Meta<typeof TextField>

export default meta

type Story = StoryObj<typeof meta>

export const TextEmpty: Story = {}

export const TextFilled: Story = { args: { value: 'La sala' } }

export const TextFocus: Story = {
  args: { value: 'La sala' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveFocus()
  },
}

export const TextError: Story = {
  args: { error: 'Escribe el nombre de la sala.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveAccessibleDescription(
      'Escribe el nombre de la sala.',
    )
  },
}

export const TextErrorFocus: Story = {
  args: { error: 'Escribe el nombre de la sala.' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveFocus()
  },
}

export const CodeFilled: Story = {
  args: {
    label: 'Código de 6 cifras',
    variant: 'code',
    value: '482015',
    placeholder: undefined,
  },
}

export const TextareaFilled: Story = {
  args: {
    label: 'Notas para las otras bandas',
    variant: 'textarea',
    value: 'Con ruedas, lleva funda.',
  },
}

export const AmountFilled: Story = {
  args: {
    label: 'Importe',
    variant: 'amount',
    value: '40',
    suffix: '€',
  },
}
