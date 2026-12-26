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
  canChoose: true,
  canWithdraw: false,
  whoToCall: 'Ana, 611 111 111',
  piece: 'pantalla de bajo',
  withdrawHref: '/hojas/link-a/se-busca/7/respuestas/1/retirar',
  back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
  youAccept:
    'Al elegirla, aceptas el trato por el cartel: le pagas tú los 40 € y respondes si algo se rompe. Queda registrado a tu nombre, con tu correo ana@correo.es y la fecha de hoy.',
} as const

const meta = {
  component: ReplyDetailView,
  args: {
    title: 'Pantalla de bajo 4×10',
    back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    reply,
    unavailable: null,
    withdrawn: false,
    waiting: false,
    chooseFailed: false,
    onChoose: fn(),
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplyDetailView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const Chosen: Story = {
  args: {
    reply: {
      ...reply,
      standing: 'chosen',
      canChoose: false,
      canWithdraw: true,
    },
  },
}

export const Expired: Story = {
  args: {
    reply: { ...reply, expired: true, standing: 'expired', canChoose: false },
  },
}

export const Declined: Story = {
  args: { reply: { ...reply, standing: 'declined', canChoose: false } },
}

export const Failed: Story = { args: { chooseFailed: true } }

export const Withdrawn: Story = { args: { withdrawn: true } }

export const OpenOtherChosen: Story = {
  args: { reply: { ...reply, standing: 'open-other-chosen' } },
}

export const Opening: Story = {
  args: {
    title: 'La hoja del concierto',
    back: { href: '/hojas/link-a/se-busca/7', name: 'La hoja del concierto' },
    reply: null,
    unavailable: 'loading',
  },
}

export const NotOpened: Story = {
  args: {
    title: 'La hoja del concierto',
    back: { href: '/hojas/link-a/se-busca/7', name: 'La hoja del concierto' },
    reply: null,
    unavailable: 'failed',
  },
}
