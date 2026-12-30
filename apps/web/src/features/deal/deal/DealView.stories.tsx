import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import type { OutcomeForm } from '../model/deal-outcome'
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
  'Juan trae su pantalla de bajo el sábado 19 de diciembre. Le pagas 40 € en mano.'

const whomToCall = {
  label: 'Juan, que alquila',
  phone: '600 000 000',
  callHref: 'tel:+34600000000',
}

const agreed = {
  title: 'Todo lo acordado',
  hint: 'La pieza, el dinero, la recogida y quién aceptó',
  blocks: [
    {
      title: 'La pieza',
      paragraphs: [
        'Pantalla de bajo 4×10, a 8 Ω. Con ruedas. Tiene una esquina golpeada, pero suena bien.',
      ],
    },
    {
      title: 'Entrega y recogida',
      paragraphs: [
        'En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la prueba de sonido, a las 17:00, y se recoge al acabar, sobre las 0:30.',
      ],
    },
    {
      title: 'El dinero',
      paragraphs: [
        '40 €, en mano al entregar. Te los paga Ana, que organiza.',
        'Si algo se rompe, responde Ana.',
      ],
    },
    {
      title: 'Las dos partes',
      paragraphs: [
        'Alquila Juan. Por el cartel, Ana, que organiza. Alguien del cartel conoce a Juan.',
        'Ana lo aceptó el lunes 14 de diciembre a las 21:05, y Juan el martes 15 a las 18:20.',
      ],
    },
  ],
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
  cancelHref: null,
  reconfirm: false,
  outcome: null,
  marked: null,
  agreed,
} satisfies DealPageShown

const supplierTimes = {
  delivery: { label: 'Entregas a las', value: '17:00' },
  pickup: { label: 'Recoges a las', value: '0:30' },
}

const organizerTimes = {
  delivery: { label: 'Entrega a las', value: '17:00' },
  pickup: { label: 'Recoge a las', value: '0:30' },
}

const cancelHref = '/tratos/1/cancelar'

const toReconfirm = {
  ...shown,
  cancelHref,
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

// Whoever organizes reads the money in their own words.
const organizerAgreed = {
  ...agreed,
  blocks: agreed.blocks.map((block) => {
    if (block.title !== 'El dinero') return block
    return {
      ...block,
      paragraphs: [
        '40 €, en mano al entregar. Se los pagas tú a Juan.',
        'Si algo se rompe, respondes tú.',
      ],
    }
  }),
}

const organizer = {
  ...shown,
  back: { href: '/hojas/hoja-a', name: 'La sala' },
  deal: organizerDeal,
  agreed: organizerAgreed,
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
    reconfirmFailure: null,
    onReconfirm: fn(),
    outcomeForm: { choice: null, reasons: [], note: '' },
    outcomeProblems: null,
    marking: false,
    markFailed: false,
    onChoose: fn(),
    onReasonChange: fn(),
    onNoteChange: fn(),
    onMark: fn(),
    titleRef: { current: null },
    reconfirmFailedRef: { current: null },
    reconfirmRef: { current: null },
    markedRef: { current: null },
    labelRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DealView>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {
  args: {
    deal: {
      ...shown,
      cancelHref,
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
  args: { deal: toReconfirm, reconfirmFailure: 'failed' },
}

export const ToReconfirmOffline: Story = {
  args: {
    deal: toReconfirm,
    lastUpdated: offline,
    reconfirmFailure: 'offline',
  },
}

export const ToReconfirmAgain: Story = {
  args: {
    deal: {
      ...toReconfirm,
      lead: 'Ana ha cambiado las horas de entrega y de recogida de tu pantalla de bajo. Reconfirma las nuevas, o cancela el trato si no puedes a esas horas.',
      times: {
        delivery: { label: 'Entregas a las', value: '16:00' },
        pickup: { label: 'Recoges a la', value: '1:00' },
      },
    },
  },
}

const reconfirmed = {
  ...shown,
  cancelHref,
  label: {
    level: 'solved',
    pictogram: 'check-disc',
    word: 'Reconfirmado',
  },
  forTheDay: {
    times: supplierTimes,
    address: {
      text: 'Calle Mayor, 12',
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

export const ReconfirmedOpen: Story = {
  args: { deal: { ...reconfirmed, forTheDay: null } },
  play: async ({ canvas, userEvent }) => {
    const summary = canvas.getByText('Todo lo acordado')

    await userEvent.click(summary)

    const piece = canvas.getByRole('heading', { level: 2, name: 'La pieza' })
    await expect(piece).toBeVisible()
    summary.closest('summary')?.blur()
  },
}

export const Loading: Story = {
  args: { deal: null, lastUpdated: null },
}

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

const cancelledLabel = {
  level: 'urgent',
  pictogram: 'cross',
  word: 'Cancelado',
} satisfies DealPageShown['label']

export const Cancelled: Story = {
  args: {
    deal: {
      ...shown,
      label: cancelledLabel,
      lead: 'Ana canceló el trato el martes 15 de diciembre: ya no hace falta que lleves tu pantalla de bajo.',
      deal: null,
    },
  },
}

export const SupplierDone: Story = {
  args: {
    deal: {
      ...shown,
      label: cancelledLabel,
      lead: 'Cancelaste el trato el martes 15 de diciembre y Ana ya lo sabe: no hace falta que lleves tu pantalla de bajo.',
      deal: null,
    },
  },
}

export const OrganizerClosed: Story = {
  args: {
    deal: {
      ...organizer,
      cancelHref,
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
      cancelHref,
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
      cancelHref,
      label: { level: 'pending', pictogram: 'clock', word: 'Sin reconfirmar' },
      lead: 'Has cambiado las horas a las que Juan entrega y recoge su pantalla de bajo, y todavía no ha reconfirmado las nuevas. Si no contesta, pégale un toque por si acaso.',
      times: {
        delivery: { label: 'Entrega a las', value: '16:00' },
        pickup: { label: 'Recoge a la', value: '1:00' },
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
      cancelHref,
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
      lead: 'Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se canceló: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.',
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

const organizerCancelled = {
  ...organizer,
  label: cancelledLabel,
  lead: 'Juan canceló el trato el martes 15 de diciembre: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.',
  deal: null,
  nextSteps:
    'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
  action: {
    label: 'Publicar otro «se busca»',
    href: '/hojas/hoja-a/piezas/1/se-busca',
    primary: true,
  },
} satisfies DealPageShown

export const OrganizerCancelled: Story = { args: { deal: organizerCancelled } }

export const OrganizerDone: Story = {
  args: {
    deal: {
      ...organizerCancelled,
      lead: 'Cancelaste el trato el martes 15 de diciembre y Juan ya lo sabe: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: La primera banda pone la pieza.',
    },
  },
}

const reconfirmedLabel = {
  level: 'solved',
  pictogram: 'check-disc',
  word: 'Reconfirmado',
} satisfies DealPageShown['label']

const notReconfirmedLabel = {
  level: 'none',
  pictogram: 'clock',
  word: 'Sin reconfirmar',
} satisfies DealPageShown['label']

const supplierGig =
  'El concierto fue el sábado 19 de diciembre, en La sala. El trato: llevar tu pantalla de bajo y cobrar 40 € en mano.'

const supplierReasons = [
  { value: 'not_paid', label: 'No me pagaron lo acordado' },
  { value: 'piece_returned_damaged', label: 'Me devolvieron la pieza dañada' },
  { value: 'not_on_time', label: 'No estaban a la hora acordada' },
  { value: 'other', label: 'Otro motivo' },
]

const toMark = {
  ...shown,
  label: reconfirmedLabel,
  deal: supplierGig,
  outcome: {
    question: '¿Cumplió el cartel con lo acordado?',
    whatIs:
      'Te pagaron los 40 € en mano y recogiste tu pantalla de bajo tal como estaba.',
    promise:
      'Se guarda con el trato. Ana no lo ve, ni nadie de fuera. No se puede cambiar después.',
    reasons: supplierReasons,
  },
} satisfies DealPageShown

const unconfirmedToMark = {
  ...toMark,
  label: notReconfirmedLabel,
} satisfies DealPageShown

const fulfilled = {
  choice: 'fulfilled',
  reasons: [],
  note: '',
} satisfies OutcomeForm
const failedWithoutReason = {
  choice: 'failed',
  reasons: [],
  note: '',
} satisfies OutcomeForm
const failedWithReason = {
  choice: 'failed',
  reasons: ['not_paid'],
  note: '',
} satisfies OutcomeForm

export const SupplierToMark: Story = {
  args: { deal: toMark },
}

export const SupplierSelected: Story = {
  args: { deal: toMark, outcomeForm: fulfilled },
}

export const SupplierError: Story = {
  args: {
    deal: toMark,
    outcomeProblems: { choice: true, reasons: false },
  },
}

export const SupplierWaiting: Story = {
  args: { deal: toMark, outcomeForm: fulfilled, marking: true },
}

export const SupplierFailed: Story = {
  args: { deal: toMark, outcomeForm: fulfilled, markFailed: true },
}

export const SupplierMarked: Story = {
  args: {
    deal: {
      ...shown,
      label: reconfirmedLabel,
      deal: supplierGig,
      marked: {
        sentence:
          'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
        wrote: null,
      },
    },
  },
}

export const SupplierReasons: Story = {
  args: { deal: toMark, outcomeForm: failedWithReason },
}

export const SupplierReasonsError: Story = {
  args: {
    deal: toMark,
    outcomeForm: failedWithoutReason,
    outcomeProblems: { choice: false, reasons: true },
  },
}

export const SupplierUnconfirmedToMark: Story = {
  args: { deal: unconfirmedToMark },
}

export const SupplierMarkedFailed: Story = {
  args: {
    deal: {
      ...shown,
      label: reconfirmedLabel,
      deal: supplierGig,
      marked: {
        sentence:
          'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado, no estaban a la hora acordada y algo más.',
        wrote: 'Escribiste: «Me dieron 30 € en vez de 40.»',
      },
    },
  },
}

const organizerToMark = {
  ...organizer,
  label: reconfirmedLabel,
  lead: 'El concierto fue el sábado 19 de diciembre.',
  deal: 'El trato: Juan traía su pantalla de bajo y cobraba 40 € en mano.',
  outcome: {
    question: '¿Cumplió Juan con lo acordado?',
    whatIs: 'Trajo su pantalla de bajo a su hora y tal como dijo.',
    promise:
      'Se guarda con el trato. Juan no lo ve, ni nadie de fuera. No se puede cambiar después.',
    reasons: [
      { value: 'piece_not_brought', label: 'No trajo la pieza' },
      { value: 'arrived_late', label: 'Llegó tarde' },
      {
        value: 'piece_not_as_described',
        label: 'La pieza no era como la describió',
      },
      { value: 'piece_not_working', label: 'La pieza no funcionaba bien' },
      { value: 'other', label: 'Otro motivo' },
    ],
  },
} satisfies DealPageShown

export const OrganizerToMark: Story = {
  args: { deal: organizerToMark },
}

export const OrganizerReasons: Story = {
  args: {
    deal: organizerToMark,
    outcomeForm: {
      choice: 'failed',
      reasons: ['piece_not_brought'],
      note: '',
    },
  },
}

export const OrganizerMarked: Story = {
  args: {
    deal: {
      ...organizer,
      label: reconfirmedLabel,
      lead: organizerToMark.lead,
      deal: organizerToMark.deal,
      marked: {
        sentence:
          'Marcaste que Juan cumplió, el domingo 20 de diciembre. Así da gusto.',
        wrote: null,
      },
    },
  },
}

export const OrganizerMarkedFailed: Story = {
  args: {
    deal: {
      ...organizer,
      label: reconfirmedLabel,
      lead: organizerToMark.lead,
      deal: organizerToMark.deal,
      marked: {
        sentence:
          'Marcaste que Juan falló, el domingo 20 de diciembre: no trajo la pieza y llegó tarde.',
        wrote: null,
      },
    },
  },
}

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

export const SupplierToMarkTablet: Story = {
  args: { deal: toMark },
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const SupplierToMarkDesktop: Story = {
  args: { deal: toMark },
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const SupplierUnconfirmedToMarkTablet: Story = {
  args: { deal: unconfirmedToMark },
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const SupplierUnconfirmedToMarkDesktop: Story = {
  args: { deal: unconfirmedToMark },
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const SupplierMarkedTablet: Story = {
  args: SupplierMarked.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const SupplierMarkedDesktop: Story = {
  args: SupplierMarked.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerMarkedTablet: Story = {
  args: OrganizerMarked.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerMarkedDesktop: Story = {
  args: OrganizerMarked.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const SupplierMarkedFailedTablet: Story = {
  args: SupplierMarkedFailed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const SupplierMarkedFailedDesktop: Story = {
  args: SupplierMarkedFailed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerMarkedFailedTablet: Story = {
  args: OrganizerMarkedFailed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerMarkedFailedDesktop: Story = {
  args: OrganizerMarkedFailed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const LoadingTablet: Story = {
  args: Loading.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const LoadingDesktop: Story = {
  args: Loading.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ToReconfirmTablet: Story = {
  args: ToReconfirm.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ToReconfirmDesktop: Story = {
  args: ToReconfirm.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ToReconfirmOfflineTablet: Story = {
  args: ToReconfirmOffline.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ToReconfirmOfflineDesktop: Story = {
  args: ToReconfirmOffline.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ReconfirmedTablet: Story = {
  args: Reconfirmed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ReconfirmedDesktop: Story = {
  args: Reconfirmed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerClosedTablet: Story = {
  args: OrganizerClosed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerClosedDesktop: Story = {
  args: OrganizerClosed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerToReconfirmTablet: Story = {
  args: OrganizerToReconfirm.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerToReconfirmDesktop: Story = {
  args: OrganizerToReconfirm.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const ToReconfirmAgainTablet: Story = {
  args: ToReconfirmAgain.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const ToReconfirmAgainDesktop: Story = {
  args: ToReconfirmAgain.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerToReconfirmAgainTablet: Story = {
  args: OrganizerToReconfirmAgain.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerToReconfirmAgainDesktop: Story = {
  args: OrganizerToReconfirmAgain.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const OrganizerNotReconfirmedTablet: Story = {
  args: OrganizerNotReconfirmed.args,
  parameters: tablet,
  globals: { viewport: { value: 'tablet' } },
}

export const OrganizerNotReconfirmedDesktop: Story = {
  args: OrganizerNotReconfirmed.args,
  parameters: desktop,
  globals: { viewport: { value: 'desktop' } },
}

export const Failed: Story = {
  args: { deal: null, failed: true, lastUpdated: null },
}
