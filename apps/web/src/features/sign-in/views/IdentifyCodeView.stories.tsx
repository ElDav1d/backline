import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { texts } from '@/shared/texts/es'
import { IdentifyCodeView } from './IdentifyCodeView'

const meta = {
  component: IdentifyCodeView,
  args: {
    back: { href: '/sign-in', name: texts.signIn.title },
    email: 'ana@correo.es',
    code: '',
    onCodeChange: fn(),
    onEnter: fn(),
    onSendAnother: fn(),
    error: null,
    waiting: false,
    slow: false,
    resent: false,
    failed: false,
    titleRef: { current: null },
    codeRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IdentifyCodeView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { code: '482015' } }

export const Wrong: Story = {
  args: { code: '482015', error: texts.signIn.code.wrong },
}

export const Expired: Story = {
  args: { code: '482015', error: texts.signIn.code.expired },
}

export const Waiting: Story = { args: { code: '482015', waiting: true } }

export const Resent: Story = { args: { resent: true } }
