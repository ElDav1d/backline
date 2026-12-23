import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import type { DayShown } from '../model/day-shown'
import { DayView } from './DayView'

const meta = {
  component: DayView,
  args: {
    title: 'Lo que toca el sábado 19 de diciembre',
    day: null,
    loading: false,
    failed: false,
    lastUpdated: null,
    back: { href: '/hojas/link-a', name: 'Venue A', onGo: fn() },
    onGo: fn(),
    onTryAgain: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DayView>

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

const full: DayShown = {
  carry: ['Combo de guitarra', 'Cabezal de bajo'],
  nothingToCarry: 'Nada. Todo lo que usáis lo pone otra banda o la sala.',
  loadListHref: '/hojas/link-a/lista-de-carga',
  soundcheck: '17:00',
  gig: '21:30',
  address: {
    text: 'Calle Mayor, 12, Vitoria-Gasteiz',
    mapHref: 'https://www.google.com/maps/search/?api=1&query=Calle%20Mayor',
  },
  contact: { lines: ['Ana', '600 000 000'], callHref: 'tel:+34600000000' },
}

export const Loading: Story = { args: { loading: true } }

export const Full: Story = { args: { day: full, lastUpdated: upToDate } }

export const NoTimes: Story = {
  args: {
    day: { ...full, soundcheck: null, gig: null },
    lastUpdated: upToDate,
  },
}

export const Offline: Story = { args: { day: full, lastUpdated: offline } }

export const Failed: Story = { args: { failed: true } }
