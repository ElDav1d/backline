import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { DealTimesShown } from '../model/deal-times'
import { DealTimesView } from './DealTimesView'

const set = {
  mode: 'set',
  title: 'Fijar los horarios',
  sentence:
    'Juan trae su pantalla de bajo a La sala el sábado 19 de diciembre.',
  reconfirmUntilHelp:
    'El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B: se toca con la pantalla que hay en la sala.',
  consequences: ['Al fijarlos, a Juan le llega un correo para que reconfirme.'],
  dealHref: '/tratos/1',
  dealName: 'Pantalla de bajo',
} satisfies DealTimesShown

const filled = {
  delivery: '17:00',
  pickup: '00:30',
  reconfirmUntil: '2026-12-17',
}

const meta = {
  component: DealTimesView,
  args: {
    shown: set,
    loadFailed: false,
    onTryAgain: fn(),
    form: { delivery: '', pickup: '', reconfirmUntil: '' },
    problems: null,
    reconfirmUntilError:
      'Elige un día entre hoy y el sábado 19, el del concierto.',
    waiting: false,
    failed: false,
    onFieldChange: fn(),
    onSend: fn(),
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    deliveryRef: { current: null },
    pickupRef: { current: null },
    reconfirmUntilRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealTimesView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { form: filled } }

export const Errors: Story = {
  args: {
    form: { delivery: '', pickup: '', reconfirmUntil: '2026-12-21' },
    problems: { delivery: true, pickup: true, reconfirmUntil: true },
  },
}

export const Waiting: Story = { args: { form: filled, waiting: true } }

export const Failed: Story = { args: { form: filled, failed: true } }

export const ChangeToReconfirm: Story = {
  args: {
    shown: {
      ...set,
      mode: 'change-to-reconfirm',
      title: 'Cambiar los horarios',
      consequences: [
        'Al cambiarlos, a Juan le llega otra vez el correo para que reconfirme, con las horas y el plazo nuevos.',
      ],
    },
    form: filled,
  },
}

export const ChangeReconfirmed: Story = {
  args: {
    shown: {
      ...set,
      mode: 'change-reconfirmed',
      title: 'Cambiar los horarios',
      sentence:
        'Juan ya reconfirmó estas horas. Si cambias alguna, le llega un correo y tiene que reconfirmar la nueva.',
      reconfirmUntilHelp: null,
      consequences: [
        'Si no contesta, el trato no se cancela: lo verás «Sin reconfirmar» y tendrás que pegarle un toque.',
      ],
    },
    form: { ...filled, delivery: '16:00', reconfirmUntil: '' },
  },
}

export const LoadFailed: Story = { args: { shown: null, loadFailed: true } }

const tablet = {
  viewport: {
    options: {
      tablet: { name: '768 px', styles: { width: '768px', height: '1024px' } },
    },
  },
}

const desktop = {
  viewport: {
    options: {
      desktop: {
        name: '1280 px',
        styles: { width: '1280px', height: '800px' },
      },
    },
  },
}

export const FilledTablet: Story = {
  args: Filled.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const FilledDesktop: Story = {
  args: Filled.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ErrorsTablet: Story = {
  args: Errors.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ErrorsDesktop: Story = {
  args: Errors.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ChangeToReconfirmTablet: Story = {
  args: ChangeToReconfirm.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ChangeToReconfirmDesktop: Story = {
  args: ChangeToReconfirm.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const LoadFailedTablet: Story = {
  args: LoadFailed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const LoadFailedDesktop: Story = {
  args: LoadFailed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}
