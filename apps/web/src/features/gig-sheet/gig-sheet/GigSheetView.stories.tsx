import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import type { PieceShown } from '../model/gig-sheet-shown'
import { GigSheetView } from './GigSheetView'

const meta = {
  component: GigSheetView,
  args: {
    sheet: null,
    loading: false,
    failed: false,
    lastUpdated: null,
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GigSheetView>

export default meta

type Story = StoryObj<typeof meta>

const upToDate: LastUpdated = {
  kind: 'info',
  text: 'Actualizado hoy a las 12:40.',
}
const offline: LastUpdated = {
  kind: 'tension',
  text: 'Sin conexión. Esto es lo que había ayer a las 19:10; puede haber cambiado.',
}

const bassCabinet: PieceShown = {
  id: 1,
  name: 'Bass cabinet',
  datum: 'Nadie la pone todavía',
  status: 'uncovered',
  tense: false,
  href: '/hojas/link-a/piezas/1',
}
const drumKit: PieceShown = {
  id: 2,
  name: 'Drum kit',
  datum: 'La pone Band A',
  status: 'covered',
  tense: false,
  href: '/hojas/link-a/piezas/2',
}
const guitarCombo: PieceShown = {
  id: 3,
  name: 'Guitar combo',
  datum: 'Band B trae el suyo',
  status: 'travels',
  tense: false,
  href: '/hojas/link-a/piezas/3',
}

// Provisional text: the photo does not say who brings it (#383).
const rented: PieceShown = {
  ...bassCabinet,
  datum: 'La trae quien la alquila',
  status: 'covered',
}

const wantedFar: PieceShown = {
  ...bassCabinet,
  datum: 'Hasta el 12 de diciembre',
  status: 'wanted',
}
const wantedNear: PieceShown = { ...wantedFar, tense: true }
const planBEnters: PieceShown = {
  ...bassCabinet,
  datum: 'Entra el plan B: Band A pone la pieza.',
  status: 'unanswered',
}

const withPieces = {
  venue: 'Venue A',
  day: 'Sábado 19 de diciembre',
  sentence: 'Falta 1 pieza de 3. Queda faena.',
  uncovered: [bassCabinet],
  solved: [drumKit, guitarCombo],
  addHref: '/hojas/link-a/piezas/nueva',
  dayHref: '/hojas/link-a/dia',
  loadListHref: '/hojas/link-a/lista-de-carga',
  chooseHref: '/hojas/link-a/nos-vale',
  copyHref: '/hojas/link-a/copiar',
}

export const Loading: Story = { args: { loading: true } }

export const WithPieces: Story = {
  args: { sheet: withPieces, lastUpdated: upToDate },
}

export const AllSolved: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      sentence: 'Todo resuelto. Mucha mierda.',
      uncovered: [],
    },
  },
}

export const NoPieces: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      sentence: '',
      uncovered: [],
      solved: [],
    },
  },
}

export const ManyPieces: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      sentence: 'Faltan 3 piezas de 8. Queda faena.',
      uncovered: [1, 2, 3].map((id) => ({ ...bassCabinet, id })),
      solved: [4, 5, 6, 7, 8].map((id) => ({ ...drumKit, id })),
    },
  },
}

export const Failed: Story = { args: { failed: true } }

export const Offline: Story = {
  args: { sheet: withPieces, lastUpdated: offline },
}

export const Wanted: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      uncovered: [wantedFar],
    },
  },
}

export const WantedNearItsDeadline: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      uncovered: [wantedNear],
    },
  },
}

export const PlanBEnters: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      uncovered: [planBEnters],
    },
  },
}

export const Rented: Story = {
  args: {
    lastUpdated: upToDate,
    sheet: {
      ...withPieces,
      sentence: 'Todo resuelto. Mucha mierda.',
      uncovered: [],
      solved: [rented, drumKit],
    },
  },
}
