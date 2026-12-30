import type { Meta, StoryObj } from '@storybook/react-vite'
import { WantedPublicView } from './WantedPublicView'

const meta = {
  component: WantedPublicView,
  args: {
    open: {
      piece: 'Pantalla de bajo',
      city: 'Vitoria-Gasteiz',
      dayAndVenue: 'Sábado 19 de diciembre, en La sala.',
      specs: '4×10, a 8 Ω. Con ruedas.',
      deadline: 'El sábado 12 de diciembre',
      replyHref: '/se-busca/1/responder',
      board: {
        href: '/tablon/Vitoria-Gasteiz',
        text: 'Ver qué más se busca en Vitoria-Gasteiz',
      },
    },
    closed: null,
    titleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WantedPublicView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const ClosedDeal: Story = {
  args: { open: null, closed: 'closed-deal' },
}

export const ClosedExpired: Story = {
  args: { open: null, closed: 'closed-expired' },
}

export const ClosedWithdrawn: Story = {
  args: { open: null, closed: 'closed-withdrawn' },
}
