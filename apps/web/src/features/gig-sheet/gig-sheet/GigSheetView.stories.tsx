import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { PieceShown } from '../model/gig-sheet-shown'
import { GigSheetView } from './GigSheetView'

const meta = {
  component: GigSheetView,
  args: {
    sheet: null,
    loading: false,
    failed: false,
    onTryAgain: fn(),
    onGo: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GigSheetView>

export default meta

type Story = StoryObj<typeof meta>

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

const wantedFar: PieceShown = {
  ...bassCabinet,
  datum: 'Hasta el 12 de diciembre',
  status: 'wanted',
}
const wantedNear: PieceShown = { ...wantedFar, tense: true }
const planBEnters: PieceShown = {
  ...bassCabinet,
  datum: 'Entra el plan B: la pone Band A.',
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
}

export const Loading: Story = { args: { loading: true } }

export const WithPieces: Story = { args: { sheet: withPieces } }

export const AllSolved: Story = {
  args: {
    sheet: {
      ...withPieces,
      sentence: 'Todo resuelto. Mucha mierda.',
      uncovered: [],
    },
  },
}

export const NoPieces: Story = {
  args: {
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
    sheet: {
      ...withPieces,
      sentence: 'Faltan 3 piezas de 8. Queda faena.',
      uncovered: [1, 2, 3].map((id) => ({ ...bassCabinet, id })),
      solved: [4, 5, 6, 7, 8].map((id) => ({ ...drumKit, id })),
    },
  },
}

export const Failed: Story = { args: { failed: true } }

export const Wanted: Story = {
  args: {
    sheet: {
      ...withPieces,
      uncovered: [wantedFar],
    },
  },
}

export const WantedNearItsDeadline: Story = {
  args: {
    sheet: {
      ...withPieces,
      uncovered: [wantedNear],
    },
  },
}

export const PlanBEnters: Story = {
  args: {
    sheet: {
      ...withPieces,
      uncovered: [planBEnters],
    },
  },
}
