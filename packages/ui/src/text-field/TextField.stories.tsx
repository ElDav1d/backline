import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { TextField } from './TextField.tsx'

const meta = {
  component: TextField,
  args: {
    label: 'Qué pieza es',
    value: '',
    onChange: fn(),
  },
} satisfies Meta<typeof TextField>

export default meta

type Story = StoryObj<typeof meta>

export const TextEmpty: Story = {
  args: { placeholder: 'Por ejemplo, ampli de bajo' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Qué pieza es' })

    await expect(field).toHaveValue('')
  },
}

export const TextFilled: Story = {
  args: { value: 'Amplificador de bajo' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Qué pieza es' })

    await expect(field).toHaveValue('Amplificador de bajo')
  },
}

export const TextFocus: Story = {
  args: { value: 'Amplificador de bajo' },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Qué pieza es' })

    await userEvent.tab()

    // The story ends in the state it names: with the keyboard focus on.
    await expect(field).toHaveFocus()
  },
}

export const TextError: Story = {
  args: { error: 'Escribe qué pieza es.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Qué pieza es' })

    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription('Escribe qué pieza es.')
  },
}

export const TextErrorFocus: Story = {
  args: { error: 'Escribe qué pieza es.' },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Qué pieza es' })

    await userEvent.tab()

    // The story ends in the state it names: in error, with the keyboard focus on.
    await expect(field).toHaveFocus()
  },
}

export const CodeFilled: Story = {
  args: { label: 'Código de 6 cifras', variant: 'code', value: '482015' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Código de 6 cifras' })

    await expect(field).toHaveValue('482015')
  },
}
