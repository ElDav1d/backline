import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ReplyDetailView } from './ReplyDetailView'

const meta = {
  component: ReplyDetailView,
  args: {
    title: 'Pantalla de bajo 4×10',
    back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    reply: {
      title: 'Pantalla de bajo 4×10',
      price: '40 €',
      specs:
        '4×10, a 8\u00A0Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.',
      vouched: true,
      expired: false,
      back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    },
    unavailable: null,
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplyDetailView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const Expired: Story = {
  args: {
    reply: {
      title: 'Pantalla de bajo 4×10',
      price: '40 €',
      specs:
        '4×10, a 8\u00A0Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.',
      vouched: true,
      expired: true,
      back: { href: '/hojas/link-a/se-busca/7', name: 'Pantalla de bajo' },
    },
  },
}
