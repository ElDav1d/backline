import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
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

// The colours of the sheet, «A qué token va cada propiedad»: the label and the
// value are ink, the box has no fill and an ink border, the example is
// `color.placeholder`, and an error takes the border and the cross to tension
// while its text stays ink. The ring is ink.
function assertField(
  canvas: {
    getByRole: (role: 'textbox', options: { name: string }) => HTMLElement
    getByText: (text: string) => HTMLElement
  },
  options: {
    label: string
    error?: string
    focused?: boolean
    empty?: boolean
  },
) {
  const field = canvas.getByRole('textbox', { name: options.label })
  const label = canvas.getByText(options.label)
  const hasError = options.error !== undefined
  assertColors(label, { color: 'color.ink' })
  assertColors(field, {
    color: 'color.ink',
    backgroundColor: null,
    borderTopColor: hasError ? 'color.tension' : 'color.ink',
  })
  if (options.empty === true)
    assertColors(field, { color: 'color.placeholder' }, '::placeholder')
  if (options.focused === true)
    assertColors(field, { outlineColor: 'color.ink' })
  if (options.error !== undefined) {
    const message = canvas.getByText(options.error)
    const cross = message.parentElement?.firstElementChild
    if (!cross) throw new globalThis.Error('El error no tiene su aspa')
    assertColors(message, { color: 'color.ink' })
    assertColors(cross, { color: 'color.tension' })
  }
}

export const TextEmpty: Story = {
  play: ({ canvas }) => {
    assertField(canvas, { label: 'Sala', empty: true })
  },
}

export const TextFilled: Story = {
  args: { value: 'La sala' },
  play: ({ canvas }) => {
    assertField(canvas, { label: 'Sala' })
  },
}

export const TextFocus: Story = {
  args: { value: 'La sala' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveFocus()
    assertField(canvas, { label: 'Sala', focused: true })
  },
}

export const TextError: Story = {
  args: { error: 'Escribe el nombre de la sala.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveAccessibleDescription(
      'Escribe el nombre de la sala.',
    )
    assertField(canvas, {
      label: 'Sala',
      error: 'Escribe el nombre de la sala.',
    })
  },
}

export const TextErrorFocus: Story = {
  args: { error: 'Escribe el nombre de la sala.' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const field = canvas.getByRole('textbox', { name: 'Sala' })
    await expect(field).toHaveFocus()
    assertField(canvas, {
      label: 'Sala',
      error: 'Escribe el nombre de la sala.',
      focused: true,
    })
  },
}

export const CodeFilled: Story = {
  args: {
    label: 'Código de 6 cifras',
    variant: 'code',
    value: '482015',
    placeholder: undefined,
  },
  play: ({ canvas }) => {
    assertField(canvas, { label: 'Código de 6 cifras' })
  },
}

export const TextareaFilled: Story = {
  args: {
    label: 'Notas para las otras bandas',
    variant: 'textarea',
    value: 'Con ruedas, lleva funda.',
  },
  play: ({ canvas }) => {
    assertColors(canvas.getByText('Notas para las otras bandas'), {
      color: 'color.ink',
    })
    const box = canvas.getByRole('textbox', {
      name: 'Notas para las otras bandas',
    })
    assertColors(box, {
      color: 'color.ink',
      backgroundColor: null,
      borderTopColor: 'color.ink',
    })
  },
}

export const AmountFilled: Story = {
  args: {
    label: 'Importe',
    variant: 'amount',
    value: '40',
    suffix: '€',
  },
  play: ({ canvas }) => {
    assertField(canvas, { label: 'Importe' })
    assertColors(canvas.getByText('€'), { color: 'color.ink' })
  },
}
