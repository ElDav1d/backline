import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { IdentifyLinkView } from './IdentifyLinkView'

const meta = {
  component: IdentifyLinkView,
  args: {
    askAnotherHref: '/sign-in',
    onEnter: fn(),
    waiting: false,
    slow: false,
    expired: false,
    failed: false,
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IdentifyLinkView>

export default meta

type Story = StoryObj<typeof meta>

export const Ready: Story = {}

export const Waiting: Story = { args: { waiting: true } }

export const Expired: Story = { args: { expired: true } }
