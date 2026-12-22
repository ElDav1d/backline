import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { PublishWantedView } from './PublishWantedView'

const meta = {
  component: PublishWantedView,
  args: {
    piece: {
      name: 'Bass cabinet',
      specs: '4×10, a 8\u00A0Ω',
      where: 'Sábado 19 de diciembre, Venue A, City A',
    },
    back: { href: '/hojas/link-a/piezas/1', name: 'Bass cabinet', onGo: fn() },
    unavailable: null,
    deadline: '',
    planB: null,
    who: '',
    whoOptions: [
      { value: 'band:1', label: 'Band A' },
      { value: 'band:2', label: 'Band B' },
      { value: 'venue', label: 'La sala' },
    ],
    playedWith: '',
    problems: null,
    waiting: false,
    failed: false,
    onDeadlineChange: fn(),
    onPlanBChange: fn(),
    onWhoChange: fn(),
    onPlayedWithChange: fn(),
    onPublish: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    deadlineRef: { current: null },
    planBRef: { current: null },
    whoRef: { current: null },
    playedWithRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PublishWantedView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = {
  args: { deadline: '2026-12-12', planB: 'provides', who: 'band:2' },
}

export const FilledOther: Story = {
  args: {
    deadline: '2026-12-12',
    planB: 'other',
    playedWith: 'Con el combo de la sala',
  },
}

export const Error: Story = {
  args: {
    problems: {
      deadline: 'missing',
      planB: true,
      who: false,
      playedWith: false,
    },
  },
}

export const Waiting: Story = {
  args: {
    deadline: '2026-12-12',
    planB: 'provides',
    who: 'band:2',
    waiting: true,
  },
}

export const Failed: Story = {
  args: {
    deadline: '2026-12-12',
    planB: 'provides',
    who: 'band:2',
    failed: true,
  },
}

export const Opening: Story = { args: { piece: null, unavailable: 'loading' } }

export const NotOpened: Story = { args: { piece: null, unavailable: 'failed' } }
