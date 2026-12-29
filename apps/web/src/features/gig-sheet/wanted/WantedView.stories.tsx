import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { WantedShown } from '../model/wanted-shown'
import { WantedView } from './WantedView'

const replies = [
  {
    id: 1,
    title: 'Pantalla de bajo 4×10, a 8\u00A0Ω',
    datum: '40 €. Le conoce alguien del cartel',
    href: '/hojas/link-a/se-busca/7/respuestas/1',
    chosen: false,
  },
  {
    id: 2,
    title: 'Pantalla de bajo 1×15, a 4\u00A0Ω',
    datum: '30 €',
    href: '/hojas/link-a/se-busca/7/respuestas/2',
    chosen: false,
  },
]

const open = {
  title: 'Pantalla de bajo',
  expired: false,
  deadline: 'Hasta el sábado 12 de diciembre.',
  planB: 'Plan B: La segunda banda pone la pieza.',
  message: null,
  replies,
  repliesTitle: '2 respuestas',
  publicPath: '/se-busca/7',
  canClose: true,
  closeHref: '/hojas/link-a/piezas/1/cerrar-se-busca',
  canEdit: true,
  editHref: '/hojas/link-a/se-busca/7/cambiar',
  canPublishAgain: false,
  publishAgainHref: '/hojas/link-a/piezas/1/se-busca',
  back: { href: '/hojas/link-a', name: 'La sala' },
} satisfies WantedShown

// What whoever organizes sends the lineup once the plan B comes in.
const message = {
  title: 'Mensaje para las bandas del cartel',
  how: 'Envíalo por donde soléis hablar. Lleva el enlace a la hoja.',
  text: 'Cambio en el concierto del sábado 19 de diciembre en La sala: entra el plan B de pantalla de bajo. La hoja dice quién pone cada cosa: https://noroadie.com/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
} satisfies WantedShown['message']

const meta = {
  component: WantedView,
  args: {
    title: 'Pantalla de bajo',
    back: { href: '/hojas/link-a', name: 'La sala' },
    wanted: open,
    unavailable: null,
    closeFailed: false,
    copied: false,
    onShare: fn(),
    messageCopied: false,
    onShareMessage: fn(),
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WantedView>

export default meta

type Story = StoryObj<typeof meta>

export const NoReplies: Story = {
  args: { wanted: { ...open, replies: [], repliesTitle: 'Respuestas' } },
}

export const WithReplies: Story = {}

export const WithChosen: Story = {
  args: {
    wanted: {
      ...open,
      replies: replies.map((reply) => ({ ...reply, chosen: reply.id === 1 })),
    },
  },
}

export const ExpiredNoReplies: Story = {
  args: {
    wanted: {
      ...open,
      expired: true,
      deadline: 'El plazo acabó el sábado 12 de diciembre.',
      planB: 'Entra el plan B: La segunda banda pone la pieza.',
      message,
      replies: [],
      repliesTitle: 'Respuestas',
      canClose: false,
      canEdit: false,
      canPublishAgain: true,
    },
  },
}

export const ExpiredWithReplies: Story = {
  args: {
    wanted: {
      ...open,
      expired: true,
      deadline: 'El plazo acabó el sábado 12 de diciembre.',
      planB: 'Entra el plan B: La segunda banda pone la pieza.',
      message,
      canClose: false,
      canEdit: false,
      canPublishAgain: true,
    },
  },
}

export const CloseFailed: Story = { args: { closeFailed: true } }

export const Failed: Story = { args: { wanted: null, unavailable: 'failed' } }
