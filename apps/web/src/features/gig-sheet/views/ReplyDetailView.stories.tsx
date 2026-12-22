import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ReplyDetailView } from './ReplyDetailView'

const reply = {
  title: 'Pantalla de bajo 4×10',
  price: '40 €',
  specs:
    '4×10, a 8\u00A0Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.',
  vouched: true,
  expired: false,
  standing: 'open',
  canWithdraw: false,
  piece: 'pantalla de bajo',
  withdrawHref: '/hojas/link-a/se-busca/7/respuestas/1/retirar',
  back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
} as const

const meta = {
  component: ReplyDetailView,
  args: {
    title: 'Pantalla de bajo 4×10',
    back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    reply,
    unavailable: null,
    withdrawn: false,
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplyDetailView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const Chosen: Story = {
  args: { reply: { ...reply, standing: 'chosen', canWithdraw: true } },
}

export const Expired: Story = {
  args: {
    reply: { ...reply, expired: true, standing: 'expired' },
  },
}

export const Declined: Story = {
  args: { reply: { ...reply, standing: 'declined' } },
}

export const Withdrawn: Story = { args: { withdrawn: true } }
