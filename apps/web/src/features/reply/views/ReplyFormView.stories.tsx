import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ReplyFormView } from './ReplyFormView'

const meta = {
  component: ReplyFormView,
  args: {
    wanted: {
      back: 'Se busca Pantalla de bajo',
      backHref: '/se-busca/7',
      whatFor:
        'Para el sábado 19 de diciembre, en La sala, Vitoria-Gasteiz. Piden: 4×10, a 8\u00A0Ω.',
    },
    form: { piece: '', specs: '', price: '', email: '', vouched: false },
    problems: null,
    waiting: false,
    failed: false,
    onPieceChange: fn(),
    onSpecsChange: fn(),
    onPriceChange: fn(),
    onEmailChange: fn(),
    onVouchedChange: fn(),
    onSend: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    pieceRef: { current: null },
    specsRef: { current: null },
    priceRef: { current: null },
    emailRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplyFormView>

export default meta

type Story = StoryObj<typeof meta>

const filled = {
  piece: 'Pantalla de bajo 4×10',
  specs: 'Ampeg SVT-410HE, 4×10 a 8\u00A0Ω, en buen estado.',
  price: '40',
  email: 'ana@correo.es',
  vouched: true,
}

export const Empty: Story = {}

export const Filled: Story = { args: { form: filled } }

export const Error: Story = {
  args: {
    problems: { piece: true, specs: true, price: true, email: true },
  },
}

export const Waiting: Story = { args: { form: filled, waiting: true } }

export const Failed: Story = { args: { form: filled, failed: true } }
