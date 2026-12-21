import type { Meta, StoryObj } from '@storybook/react-vite'
import { WantedCardView } from './WantedCardView'

const meta = {
  component: WantedCardView,
  args: {
    piece: 'Pantalla de bajo',
    city: 'Vitoria-Gasteiz',
    day: 'Sábado 19 de diciembre',
    sizes: { piece: 120, city: 96, day: 56 },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WantedCardView>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
