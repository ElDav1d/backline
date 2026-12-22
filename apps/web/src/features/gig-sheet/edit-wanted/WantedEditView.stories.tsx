import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WantedEditView } from './WantedEditView'

const meta = {
  component: WantedEditView,
  args: {
    back: {
      href: '/hojas/link-a/se-busca/7',
      name: 'Pantalla de bajo',
      onGo: fn(),
    },
    unavailable: null,
    deadline: '2026-12-14',
    planB: 'provides',
    who: 'band:2',
    whoOptions: [
      { value: 'band:1', label: 'La primera banda' },
      { value: 'band:2', label: 'La segunda banda' },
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
    onSave: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
    deadlineRef: { current: null },
    planBRef: { current: null },
    whoRef: { current: null },
    playedWithRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WantedEditView>

export default meta

type Story = StoryObj<typeof meta>

export const Filled: Story = {}

export const Error: Story = {
  args: {
    deadline: '',
    planB: null,
    who: '',
    problems: {
      deadline: 'missing',
      planB: true,
      who: false,
      playedWith: false,
    },
  },
}

export const Waiting: Story = { args: { waiting: true } }

export const Failed: Story = { args: { failed: true } }

export const Opening: Story = { args: { unavailable: 'loading' } }

export const NotOpened: Story = { args: { unavailable: 'failed' } }
