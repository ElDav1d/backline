import type { Meta, StoryObj } from '@storybook/react-vite'
import { Datum } from './Datum'

// The datum goes inside a `dl`, the one of whoever uses it: without it the
// accessibility check fails.
const meta = {
  component: Datum,
  decorators: [
    (Story) => (
      <dl>
        <Story />
      </dl>
    ),
  ],
} satisfies Meta<typeof Datum>

export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {
  args: { label: 'Prueba de sonido', value: '17:00' },
}

export const Link: Story = {
  args: {
    label: 'Dirección de la sala',
    value: 'Calle Mayor, 12, 01004 Vitoria-Gasteiz',
    link: { label: 'Abrir en el mapa', href: '/mapa' },
  },
}
