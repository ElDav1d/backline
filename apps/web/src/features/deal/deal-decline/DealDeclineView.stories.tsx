import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DealDeclineView } from './DealDeclineView'

const meta = {
  component: DealDeclineView,
  args: {
    terms: { piece: 'pantalla de bajo', organizer: 'Ana' },
    unavailable: null,
    onTryAgain: fn(),
    back: { href: '/tratos/1?token=t', onGo: fn() },
    waiting: false,
    failed: false,
    onDecline: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealDeclineView>

export default meta

type Story = StoryObj<typeof meta>

export const Confirm: Story = {}

export const Waiting: Story = { args: { waiting: true } }

export const Failed: Story = { args: { failed: true } }

export const Opening: Story = { args: { terms: null, unavailable: 'loading' } }

export const NotOpened: Story = { args: { terms: null, unavailable: 'failed' } }
