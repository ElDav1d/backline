import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import type { LoadListShown } from '../model/load-list-shown'
import { LoadListView } from './LoadListView'

const meta = {
  component: LoadListView,
  args: {
    list: null,
    loading: false,
    failed: false,
    lastUpdated: null,
    back: { href: '/hojas/link-a', name: 'Venue A', onGo: fn() },
    onChooseBand: fn(),
    onTryAgain: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LoadListView>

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

const withPieces: LoadListShown = {
  band: '1',
  bands: [
    { value: '1', label: 'Band A' },
    { value: '2', label: 'Band B' },
  ],
  carry: [
    { id: 1, name: 'Combo de guitarra', datum: 'Traéis el vuestro' },
    { id: 2, name: 'Base de batería', datum: 'Lo ponéis para todo el cartel' },
  ],
  dontCarry: [
    { id: 3, name: 'Cabezal de bajo', datum: 'La pone Band B' },
    { id: 4, name: 'Monitores', datum: 'Lo pone la sala' },
  ],
  nothing: null,
  noPieces: false,
}

export const Loading: Story = { args: { loading: true } }

export const WithPieces: Story = {
  args: { list: withPieces, lastUpdated: upToDate },
}

export const Nothing: Story = {
  args: {
    lastUpdated: upToDate,
    list: {
      ...withPieces,
      carry: [],
      nothing: 'Nada. Todo lo que usáis lo pone otra banda o la sala.',
    },
  },
}

export const NoPieces: Story = {
  args: {
    lastUpdated: upToDate,
    list: { ...withPieces, carry: [], dontCarry: [], noPieces: true },
  },
}

export const Failed: Story = { args: { failed: true } }

export const Offline: Story = {
  args: { list: withPieces, lastUpdated: offline },
}
