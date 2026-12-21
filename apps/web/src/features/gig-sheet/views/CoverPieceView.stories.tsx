import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { CoverPieceView } from './CoverPieceView'

const meta = {
  component: CoverPieceView,
  args: {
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

export const Covered: Story = {}

export const WithoutReplies: Story = { args: { replies: null } }

export const Waiting: Story = { args: { waiting: true } }

export const Failed: Story = { args: { failed: true } }

export const Opening: Story = {
  args: { provider: null, unavailable: 'loading' },
}

export const NotOpened: Story = {
  args: { provider: null, unavailable: 'failed' },
}
