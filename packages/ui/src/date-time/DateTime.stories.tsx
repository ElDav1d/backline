import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
import { DateTime } from './DateTime'

const meta = {
  component: DateTime,
  args: {
    kind: 'date',
    label: 'Día del concierto',
    value: '',
    onChange: fn(),
    // The screens give a ref to the fields whose error takes the focus.
    ref: { current: null },
  },
} satisfies Meta<typeof DateTime>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet, «A qué token va cada propiedad»: the label and the
// value are ink, the format of an empty one is `color.placeholder`, the box has
// no fill and an ink border, and an error takes the border and the cross to
// tension while its text stays ink.
function assertField(
  field: HTMLElement,
  label: HTMLElement,
  options: { empty: boolean; error?: HTMLElement },
) {
  assertColors(label, { color: 'color.ink' })
  assertColors(field, {
    color: options.empty ? 'color.placeholder' : 'color.ink',
    backgroundColor: null,
    borderTopColor: options.error === undefined ? 'color.ink' : 'color.tension',
  })
  if (options.error !== undefined) {
    const cross = options.error.parentElement?.firstElementChild
    if (!cross) throw new globalThis.Error('El error no tiene su aspa')
    assertColors(options.error, { color: 'color.ink' })
    assertColors(cross, { color: 'color.tension' })
  }
}

export const DateEmpty: Story = {
  play: ({ canvas }) => {
    const field = canvas.getByLabelText('Día del concierto')
    assertField(field, canvas.getByText('Día del concierto'), { empty: true })
  },
}

export const DateFilled: Story = {
  args: { value: '2026-12-19' },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText('Día del concierto')
    await expect(field).toHaveValue('2026-12-19')
    assertField(field, canvas.getByText('Día del concierto'), { empty: false })
  },
}

export const DateError: Story = {
  args: {
    label: 'Reconfirmar hasta el',
    value: '2026-12-21',
    error: 'Elige un día entre hoy y el sábado 19, el del concierto.',
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText('Reconfirmar hasta el')
    await expect(field).toHaveAccessibleDescription(
      'Elige un día entre hoy y el sábado 19, el del concierto.',
    )
    assertField(field, canvas.getByText('Reconfirmar hasta el'), {
      empty: false,
      error: canvas.getByText(
        'Elige un día entre hoy y el sábado 19, el del concierto.',
      ),
    })
  },
}

export const TimeEmpty: Story = {
  args: { kind: 'time', label: 'Apertura', ref: undefined },
  play: ({ canvas }) => {
    const field = canvas.getByLabelText('Apertura')
    assertField(field, canvas.getByText('Apertura'), { empty: true })
  },
}

export const TimeFilled: Story = {
  args: { kind: 'time', label: 'Apertura', ref: undefined, value: '21:30' },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText('Apertura')
    await expect(field).toHaveValue('21:30')
    assertField(field, canvas.getByText('Apertura'), { empty: false })
  },
}

export const TimeError: Story = {
  args: {
    kind: 'time',
    label: 'Recogida a las',
    error: 'Pon la hora de recogida.',
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText('Recogida a las')
    await expect(field).toHaveAccessibleDescription('Pon la hora de recogida.')
    assertField(field, canvas.getByText('Recogida a las'), {
      empty: true,
      error: canvas.getByText('Pon la hora de recogida.'),
    })
  },
}
