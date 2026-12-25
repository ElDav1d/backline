import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WhoView } from './WhoView'

const meta = {
  component: WhoView,
  args: {
    form: { name: '', band: '', role: '' },
    bands: [
      { value: '1', label: 'Band A' },
      { value: '2', label: 'Band B' },
    ],
    errors: { name: false, band: false, role: false },
    onNameChange: fn(),
    onBandChange: fn(),
    onRoleChange: fn(),
    onSubmit: fn(),
    onGo: fn(),
    titleRef: { current: null },
    nameRef: { current: null },
    bandRef: { current: null },
    roleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WhoView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = {
  args: { form: { name: 'Ana', band: '1', role: 'batería' } },
}

export const Error: Story = {
  args: { errors: { name: true, band: true, role: true } },
}
