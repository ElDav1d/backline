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
    reply: {
      title: 'Pantalla de bajo 4×10',
      price: '40 €',
      specs: null,
      vouched: false,
      expired: false,
      standing: 'chosen',
      canChoose: false,
      canWithdraw: true,
      whoToCall: 'Ana, 611 111 111',
      piece: 'pantalla de bajo',
      withdrawHref: '/hojas/link-a/se-busca/7/respuestas/1/retirar',
      back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    },
    unavailable: null,
    onTryAgain: fn(),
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

export const Opening: Story = { args: { reply: null, unavailable: 'loading' } }

export const NotOpened: Story = { args: { reply: null, unavailable: 'failed' } }
