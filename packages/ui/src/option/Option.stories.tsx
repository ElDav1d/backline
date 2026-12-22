import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { expect, fn } from 'storybook/test'
import { Option, OptionGroup } from './Option'

// An option goes inside a group with its question: without it the
// accessibility check fails.
function inGroup(Story: () => ReactNode) {
  return <OptionGroup question="¿Quién pone la segunda?">{Story()}</OptionGroup>
}

const meta = {
  component: Option,
} satisfies Meta<typeof Option>

export default meta

type Story = StoryObj<typeof meta>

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
}

export const RadioChecked: Story = {
  args: { ...radio, checked: true },
  decorators: [inGroup],
}

// The focus ring is drawn when the keyboard puts the focus on the option.
export const RadioFocus: Story = {
  args: { ...radio, checked: false },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('radio', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
  },
}

export const RadioCheckedFocus: Story = {
  args: { ...radio, checked: true },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('radio', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
  },
}

export const CheckboxUnchecked: Story = {
  args: { ...checkbox, checked: false },
  decorators: [inGroup],
}

export const CheckboxChecked: Story = {
  args: { ...checkbox, checked: true },
  decorators: [inGroup],
}

export const CheckboxFocus: Story = {
  args: { ...checkbox, checked: false },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('checkbox', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
  },
}

export const CheckboxCheckedFocus: Story = {
  args: { ...checkbox, checked: true },
  decorators: [inGroup],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const option = canvas.getByRole('checkbox', { name: 'La segunda banda' })
    await expect(option).toHaveFocus()
  },
}
