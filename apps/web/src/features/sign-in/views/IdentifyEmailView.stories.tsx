import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { texts } from '@/shared/texts/es'
import { IdentifyEmailView } from './IdentifyEmailView'

const meta = {
  component: IdentifyEmailView,
  args: {
    back: { href: '/hojas/nueva', name: 'Crear la hoja' },
    email: '',
    onEmailChange: fn(),
    onSend: fn(),
    error: null,
    waiting: false,
    slow: false,
    failed: false,
    titleRef: { current: null },
    emailRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IdentifyEmailView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { email: 'ana@correo.es' } }

export const Error: Story = {
  args: { email: 'ana', error: texts.signIn.emailError },
}

export const Waiting: Story = {
  args: { email: 'ana@correo.es', waiting: true },
}

export const WaitingSlow: Story = {
  args: { email: 'ana@correo.es', waiting: true, slow: true },
}

export const SendFailed: Story = {
  args: { email: 'ana@correo.es', failed: true },
}
