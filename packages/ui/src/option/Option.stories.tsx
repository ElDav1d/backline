import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { expect, fn } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
import { Option, OptionGroup } from './Option'

// An option goes inside a group with its question: without it the
// accessibility check fails.
function inGroup(Story: () => ReactNode) {
  return <OptionGroup question="¿Quién pone la segunda?">{Story()}</OptionGroup>
}

function inGroupWithError(Story: () => ReactNode) {
  return (
    <OptionGroup question="¿Quién pone la segunda?" error="Elige una opción.">
      {Story()}
    </OptionGroup>
  )
}

const meta = {
  component: Option,
} satisfies Meta<typeof Option>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet, «A qué token va cada propiedad»: the question and
// the label are ink; the control has an ink border, or a tension one when its
// group is wrong; the dot of a chosen radio is ink; a ticked box is filled with
// ink and its tick is of the surface; the ring goes round the row, in ink; and
// the error of the group says its text in ink, with a cross of tension.
function assertOption(
  canvas: {
    getByRole: (
      role: 'radio' | 'checkbox' | 'group',
      options: { name: string },
    ) => HTMLElement
    getByText: (text: string) => HTMLElement
  },
  options: {
    kind: 'radio' | 'checkbox'
    checked: boolean
    focused?: boolean
    error?: boolean
  },
) {
  const input = canvas.getByRole(options.kind, { name: 'La segunda banda' })
  const row = input.parentElement
  const control = input.nextElementSibling
  if (!row || !control) throw new globalThis.Error('Falta la fila de la opción')
  assertColors(canvas.getByText('¿Quién pone la segunda?'), {
    color: 'color.ink',
  })
  assertColors(canvas.getByText('La segunda banda'), { color: 'color.ink' })
  const isBox = options.kind === 'checkbox'
  const filled = isBox && options.checked
  const fill = () => {
    if (filled) return 'color.ink'
    return null
  }
  assertColors(control, {
    borderTopColor: options.error === true ? 'color.tension' : 'color.ink',
    backgroundColor: fill(),
  })
  if (filled && control.firstElementChild)
    assertColors(control.firstElementChild, { color: 'color.surface' })
  if (!isBox && options.checked)
    assertColors(control, { backgroundColor: 'color.ink' }, '::after')
  if (options.focused === true) assertColors(row, { outlineColor: 'color.ink' })
  if (options.error === true) {
    const message = canvas.getByText('Elige una opción.')
    const cross = message.parentElement?.firstElementChild
    if (!cross) throw new globalThis.Error('El error no tiene su aspa')
    assertColors(message, { color: 'color.ink' })
    assertColors(cross, { color: 'color.tension' })
  }
}

const radio = {
  kind: 'radio',
  group: 'second',
  label: 'La segunda banda',
  onChoose: fn(),
} as const

const checkbox = {
  kind: 'checkbox',
  label: 'La segunda banda',
  onChange: fn(),
} as const

export const RadioUnchecked: Story = {
  args: { ...radio, checked: false },
  decorators: [inGroup],
  play: ({ canvas }) => {
    assertOption(canvas, { kind: 'radio', checked: false })
  },
}

export const RadioChecked: Story = {
  args: { ...radio, checked: true },
  decorators: [inGroup],
  play: ({ canvas }) => {
    assertOption(canvas, { kind: 'radio', checked: true })
  },
}

// The focus ring is drawn when the keyboard puts the focus on the option.
export const RadioFocus: Story = {
  args: { ...radio, checked: false },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('radio', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
    assertOption(canvas, { kind: 'radio', checked: false, focused: true })
  },
}

export const RadioCheckedFocus: Story = {
  args: { ...radio, checked: true },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('radio', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
    assertOption(canvas, { kind: 'radio', checked: true, focused: true })
  },
}

// The border of the control takes the colour of tension when its group is wrong.
export const RadioError: Story = {
  args: { ...radio, checked: false },
  decorators: [inGroupWithError],
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: '¿Quién pone la segunda?' })
    await expect(group).toHaveAccessibleDescription('Elige una opción.')
    assertOption(canvas, { kind: 'radio', checked: false, error: true })
  },
}

export const CheckboxUnchecked: Story = {
  args: { ...checkbox, checked: false },
  decorators: [inGroup],
  play: ({ canvas }) => {
    assertOption(canvas, { kind: 'checkbox', checked: false })
  },
}

export const CheckboxChecked: Story = {
  args: { ...checkbox, checked: true },
  decorators: [inGroup],
  play: ({ canvas }) => {
    assertOption(canvas, { kind: 'checkbox', checked: true })
  },
}

export const CheckboxFocus: Story = {
  args: { ...checkbox, checked: false },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('checkbox', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
    assertOption(canvas, { kind: 'checkbox', checked: false, focused: true })
  },
}

export const CheckboxCheckedFocus: Story = {
  args: { ...checkbox, checked: true },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('checkbox', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
    assertOption(canvas, { kind: 'checkbox', checked: true, focused: true })
  },
}

// The border of the control takes the colour of tension when its group is wrong.
export const CheckboxError: Story = {
  args: { ...checkbox, checked: false },
  decorators: [inGroupWithError],
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: '¿Quién pone la segunda?' })
    await expect(group).toHaveAccessibleDescription('Elige una opción.')
    assertOption(canvas, { kind: 'checkbox', checked: false, error: true })
  },
}
