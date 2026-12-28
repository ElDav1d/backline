import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DealCancelView } from './DealCancelView'

const organizer =
  'Le avisaremos a Juan, que alquila, y entra el plan B: se toca con la pantalla que hay en la sala. Queda escrito que lo cancelaste tú y cuándo.'

const meta = {
  component: DealCancelView,
  args: {
    consequence:
      'Le avisaremos a Ana, que organiza, y ya no tendrás que llevar tu pantalla de bajo. Queda escrito que lo cancelaste tú y cuándo.',
    loadFailed: false,
    onTryAgain: fn(),
    back: { href: '/tratos/1', name: 'Pantalla de bajo', onGo: fn() },
    waiting: false,
    failed: false,
    onCancel: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealCancelView>

export default meta

type Story = StoryObj<typeof meta>

export const SupplierConfirm: Story = {}

export const SupplierWaiting: Story = { args: { waiting: true } }

export const SupplierFailed: Story = { args: { failed: true } }

export const OrganizerConfirm: Story = { args: { consequence: organizer } }

export const OrganizerWaiting: Story = {
  args: { consequence: organizer, waiting: true },
}

export const OrganizerFailed: Story = {
  args: { consequence: organizer, failed: true },
}
