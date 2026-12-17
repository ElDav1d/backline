import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { GigSheetView } from './GigSheetView'

const meta = {
  component: GigSheetView,
  args: {
    sheet: null,
    loading: false,
    failed: false,
    onTryAgain: fn(),
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GigSheetView>

export default meta

type Story = StoryObj<typeof meta>

export const Loading: Story = { args: { loading: true } }

export const Opened: Story = {
  args: {
    sheet: {
      venue: 'Venue A',
      day: 'Sábado 19 de diciembre',
      address: 'Calle Mayor, 12',
      contact: 'Contact A, 600000000',
      times: [
        { label: 'Prueba de sonido', time: '17:00' },
        { label: 'Concierto', time: '21:30' },
      ],
      bands: ['Band A', 'Band B'],
    },
  },
}

export const OnlyWhatIsRequired: Story = {
  args: {
    sheet: {
      venue: 'Venue A',
      day: 'Sábado 19 de diciembre',
      address: null,
      contact: null,
      times: [],
      bands: ['Band A'],
    },
  },
}

export const Failed: Story = { args: { failed: true } }
