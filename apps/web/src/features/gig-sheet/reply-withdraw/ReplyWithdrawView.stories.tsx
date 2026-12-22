import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ReplyWithdrawView } from './ReplyWithdrawView'

const meta = {
  component: ReplyWithdrawView,
  args: {
    back: {
      href: '/hojas/link-a/se-busca/7/respuestas/1',
      name: 'Pantalla de bajo 4×10',
      onGo: fn(),
    },
    piece: 'pantalla de bajo',
    waiting: false,
    failed: false,
    onWithdraw: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplyWithdrawView>

export default meta

type Story = StoryObj<typeof meta>

export const Confirm: Story = {}

export const Waiting: Story = { args: { waiting: true } }

export const Failed: Story = { args: { failed: true } }
