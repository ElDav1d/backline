import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { PieceView } from './PieceView'

const meta = {
  component: PieceView,
  args: {
    title: 'Añadir una pieza',
    name: '',
    specs: '',
    isNew: true,
    who: '',
    whoOptions: [
      { value: '', label: 'Nadie todavía' },
      { value: 'band:1', label: 'Band A' },
      { value: 'band:2', label: 'Band B' },
      { value: 'venue', label: 'La sala' },
    ],
    back: { href: '/hojas/link-a', name: 'Venue A', onGo: fn() },
    unavailable: null,
    nameMissing: false,
    waiting: false,
    failed: false,
    onNameChange: fn(),
    onSpecsChange: fn(),
    onWhoChange: fn(),
    onSave: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    nameRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PieceView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = {
  args: {
    name: 'Bass cabinet',
    specs: 'Por ejemplo, 4×10, a 8\u00A0Ω',
    who: 'band:1',
  },
}

export const Error: Story = { args: { nameMissing: true } }

export const Waiting: Story = {
  args: { name: 'Bass cabinet', waiting: true },
}

export const Failed: Story = {
  args: { name: 'Bass cabinet', failed: true },
}

// A piece the sheet already has: its name and specs are shown, not written.
export const Existing: Story = {
  args: {
    title: 'Bass cabinet',
    isNew: false,
    specs: '4×10, a 8\u00A0Ω',
    who: 'band:1',
  },
}

export const Opening: Story = {
  args: { title: 'Añadir una pieza', isNew: false, unavailable: 'loading' },
}

export const NotOpened: Story = {
  args: { title: 'Añadir una pieza', isNew: false, unavailable: 'failed' },
}
