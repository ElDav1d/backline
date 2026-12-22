import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CoverPieceView } from './CoverPieceView'

const meta = {
  component: CoverPieceView,
  args: {
    title: '¿Dar la pieza por cubierta y cerrar el «se busca»?',
    provider: 'La pone Band B.',
    replies:
      'Las 2 personas que respondieron recibirán un correo que dice que ya no se busca.',
    back: { href: '/hojas/link-a/piezas/1', name: 'Bass cabinet', onGo: fn() },
    unavailable: null,
    waiting: false,
    failed: false,
    onClose: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CoverPieceView>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: '¿Cerrar el «se busca» sin elegir a nadie?',
    provider: 'La pieza se queda sin cubrir.',
  },
}

export const Covered: Story = {}

export const WithoutReplies: Story = { args: { replies: null } }

export const Waiting: Story = { args: { waiting: true } }

export const Failed: Story = { args: { failed: true } }

export const Opening: Story = {
  args: { provider: '', unavailable: 'loading' },
}

export const NotOpened: Story = {
  args: { provider: '', unavailable: 'failed' },
}
