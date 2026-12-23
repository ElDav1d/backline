import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import type { DealPageShown } from '../model/deal-page'
import { DealView } from './DealView'

const upToDate: LastUpdated = {
  kind: 'info',
  text: 'Actualizado hoy a las 12:40.',
}
const offline: LastUpdated = {
  kind: 'tension',
  text: 'Sin conexión. Esto es lo que había ayer a las 19:10; puede haber cambiado.',
}

const supplierDeal =
  'Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado 19 de diciembre. Cobras 40 € en mano.'
const organizerDeal =
  'Juan trae su pantalla de bajo el sábado 19 de diciembre. Pagáis 40 € en mano: 20 € La primera banda y 20 € La segunda banda.'

const whomToCall = {
  label: 'Juan, que alquila',
  phone: '600 000 000',
  callHref: 'tel:+34600000000',
}

const shown = {
  title: 'Pantalla de bajo',
  back: null,
  label: null,
  lead: null,
  deal: supplierDeal,
  nextSteps: null,
  times: null,
  forTheDay: null,
  whomToCall: null,
  action: null,
  reconfirm: false,
} satisfies DealPageShown

const supplierTimes = {
  delivery: { label: 'Entregas a las', value: '17:00' },
  pickup: { label: 'Recoges a las', value: '0:30' },
}

const organizerTimes = {
  delivery: { label: 'Entrega a las', value: '17:00' },
  pickup: { label: 'Recoge a las', value: '0:30' },
}

const toReconfirm = {
  ...shown,
  label: { level: 'pending', pictogram: 'clock', word: 'Sin reconfirmar' },
  lead: 'Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se cancela.',
  times: supplierTimes,
  reconfirm: true,
} satisfies DealPageShown

const changeTimes = {
  label: 'Cambiar los horarios',
  href: '/tratos/1/horarios',
  primary: false,
}

const organizer = {
  ...shown,
  back: { href: '/hojas/hoja-a', name: 'La sala' },
  deal: organizerDeal,
} satisfies DealPageShown

const meta = {
  component: DealView,
  args: {
    deal: shown,
    failed: false,
    lastUpdated: upToDate,
    onTryAgain: fn(),
    onGo: fn(),
    reconfirming: false,
    reconfirmFailed: false,
    onReconfirm: fn(),
    titleRef: { current: null },
    reconfirmFailedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealView>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {
  args: {
    deal: {
      ...shown,
      label: { level: 'none', pictogram: 'check', word: 'Cerrado' },
      lead: 'Ana fijará las horas unos días antes, y te llegará un correo para reconfirmarlas.',
    },
  },
}

export const ToReconfirm: Story = {
  args: { deal: toReconfirm },
}

export const ToReconfirmWaiting: Story = {
  args: { deal: toReconfirm, reconfirming: true },
}

export const ToReconfirmFailed: Story = {
  args: { deal: toReconfirm, reconfirmFailed: true },
}

export const ToReconfirmAgain: Story = {
  args: {
    deal: {
      ...toReconfirm,
      lead: 'Ana ha cambiado la hora de entrega. Reconfirma la nueva, o cancela el trato si no puedes.',
      times: {
        ...supplierTimes,
        delivery: { label: 'Entregas a las', value: '16:00' },
      },
    },
  },
}

const reconfirmed = {
  ...shown,
  label: {
    level: 'solved',
    pictogram: 'check-disc',
    word: 'Reconfirmado',
  },
  forTheDay: {
    times: supplierTimes,
    address: {
      text: 'La sala, Calle Mayor, 12, Vitoria-Gasteiz',
      mapHref: 'https://www.google.com/maps/search/?api=1&query=a',
    },
    contact: {
      label: 'Ana, que organiza',
      phone: '611 111 111',
      callHref: 'tel:+34611111111',
    },
  },
} satisfies DealPageShown

export const Reconfirmed: Story = { args: { deal: reconfirmed } }

export const Offline: Story = {
  args: { deal: reconfirmed, lastUpdated: offline },
}

export const NotReconfirmed: Story = {
  args: {
    deal: {
      ...shown,
      label: { level: 'urgent', pictogram: 'cross', word: 'Cancelado' },
      lead: 'No reconfirmaste hasta el jueves 17 de diciembre y el trato se canceló: ya no hace falta que lleves tu pantalla de bajo.',
      deal: null,
    },
  },
}

export const OrganizerClosed: Story = {
  args: {
    deal: {
      ...organizer,
      label: { level: 'none', pictogram: 'check', word: 'Cerrado' },
      lead: 'Fija los horarios para que Juan pueda reconfirmar.',
      whomToCall,
      action: {
        label: 'Fijar los horarios',
        href: '/tratos/1/horarios',
        primary: true,
      },
    },
  },
}

export const OrganizerToReconfirm: Story = {
  args: {
    deal: {
      ...organizer,
      label: { level: 'pending', pictogram: 'clock', word: 'Sin reconfirmar' },
      lead: 'Juan puede reconfirmar hasta el jueves 17 de diciembre. Si no, el trato se cancela y entra el plan B.',
      times: organizerTimes,
      whomToCall,
      action: changeTimes,
    },
  },
}

export const OrganizerToReconfirmAgain: Story = {
  args: {
    deal: {
      ...organizer,
      label: { level: 'pending', pictogram: 'clock', word: 'Sin reconfirmar' },
      lead: 'Has cambiado la hora de entrega y Juan todavía no ha reconfirmado la nueva. Si no contesta, llámalo.',
      times: {
        ...organizerTimes,
        delivery: { label: 'Entrega a las', value: '16:00' },
      },
      whomToCall,
      action: changeTimes,
    },
  },
}

export const OrganizerReconfirmed: Story = {
  args: {
    deal: {
      ...organizer,
      label: {
        level: 'solved',
        pictogram: 'check-disc',
        word: 'Reconfirmado',
      },
      lead: 'Juan reconfirmó el miércoles 16 de diciembre.',
      times: organizerTimes,
      whomToCall,
      action: changeTimes,
    },
  },
}

export const OrganizerNotReconfirmed: Story = {
  args: {
    deal: {
      ...organizer,
      label: { level: 'urgent', pictogram: 'cross', word: 'Cancelado' },
      lead: 'Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se canceló.',
      deal: null,
      nextSteps:
        'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
      action: {
        label: 'Publicar otro «se busca»',
        href: '/hojas/hoja-a/piezas/1/se-busca',
        primary: true,
      },
    },
  },
}

export const Failed: Story = {
  args: { deal: null, failed: true, lastUpdated: null },
}
