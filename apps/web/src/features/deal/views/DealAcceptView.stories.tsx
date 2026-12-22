import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DealAcceptView } from './DealAcceptView'

const deal = {
  deal: 'Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.',
  piece:
    'Pantalla de bajo 4×10, a 8\u00A0Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.',
  handOver:
    'En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
  money:
    '40 €, en mano al entregar. Lo pagan La primera banda y La segunda banda, que la usan: 20 € cada una.',
  broken: 'Si algo se rompe, lo paga quien lo rompe.',
  organizer: 'Ana',
  email: 'juan@correo.es',
}

const gone = {
  dayAndPlace: 'Sábado 19 de diciembre, en La sala, Vitoria-Gasteiz.',
  piece: 'Pantalla de bajo 4×10, a 8\u00A0Ω. Con ruedas.',
}

const meta = {
  component: DealAcceptView,
  args: {
    deal,
    gone: null,
    loadFailed: false,
    onTryAgain: fn(),
    form: { name: '', phone: '' },
    problems: null,
    waiting: false,
    failed: false,
    onNameChange: fn(),
    onPhoneChange: fn(),
    onAccept: fn(),
    declineHref: '/tratos/1/no-puedo?token=t',
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    nameRef: { current: null },
    phoneRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealAcceptView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const MissingPhone: Story = {
  args: {
    form: { name: 'Juan', phone: '' },
    problems: { name: false, phone: true },
  },
}

export const MissingName: Story = {
  args: {
    form: { name: '', phone: '622 222 222' },
    problems: { name: true, phone: false },
  },
}

export const Withdrawn: Story = {
  args: {
    deal: null,
    gone: {
      ...gone,
      said: 'Este trato ya no está disponible: quien organiza ha elegido otra respuesta o ha retirado su elección. Gracias por echar un cable.',
    },
  },
}

export const Expired: Story = {
  args: {
    deal: null,
    gone: {
      ...gone,
      said: 'Se acabó el plazo para aceptar este trato. Ya no hace falta que hagas nada.',
    },
  },
}

export const Failed: Story = {
  args: { form: { name: 'Juan', phone: '600 000 000' }, failed: true },
}

export const Declined: Story = {
  args: {
    deal: null,
    gone: {
      ...gone,
      said: 'Le hemos dicho a Ana que no puedes llevarla. Ya no hace falta que hagas nada. Gracias por avisar.',
    },
  },
}
