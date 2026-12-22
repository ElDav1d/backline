import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { PieceToChoose } from '../model/choices-shown'
import { ChoicesView } from './ChoicesView'

const bassCabinet: PieceToChoose = {
  id: 1,
  name: 'Pantalla de bajo',
  datum: 'La pone Band B. 4×10, a 8\u00A0Ω',
  chosen: null,
  saidBy: null,
}

const drumKit: PieceToChoose = {
  id: 2,
  name: 'Batería',
  datum: 'Lo pone la sala',
  chosen: null,
  saidBy: null,
}

const guitarCombo: PieceToChoose = {
  id: 3,
  name: 'Combo de guitarra',
  datum: 'Nadie la pone todavía',
  chosen: null,
  saidBy: null,
}

const meta = {
  component: ChoicesView,
  args: {
    title: 'Qué nos vale',
    answeringFor: 'Respondes por Band A. Dilo pieza a pieza.',
    pieces: [bassCabinet, drumKit, guitarCombo],
    back: { href: '/hojas/link-a', name: 'Venue A', onGo: fn() },
    unavailable: null,
    waiting: false,
    failed: false,
    onChoose: fn(),
    onSave: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ChoicesView>

export default meta

type Story = StoryObj<typeof meta>

export const None: Story = {}

const answered = [
  {
    ...bassCabinet,
    chosen: 'accepts_shared',
    saidBy: 'Lo dijo Ana, batería, el 12 de diciembre.',
  },
  {
    ...drumKit,
    chosen: 'brings_own',
    saidBy: 'Lo dijo Ana, batería, hoy.',
  },
] satisfies PieceToChoose[]

export const Partial: Story = {
  args: { pieces: [...answered, guitarCombo] },
}

export const All: Story = {
  args: {
    pieces: [
      ...answered,
      {
        ...guitarCombo,
        chosen: 'accepts_shared',
        saidBy: 'Lo dijo Ana, batería, hoy.',
      },
    ],
  },
}

export const Waiting: Story = {
  args: { pieces: [...answered, guitarCombo], waiting: true },
}

export const Failed: Story = {
  args: { pieces: [...answered, guitarCombo], failed: true },
}
