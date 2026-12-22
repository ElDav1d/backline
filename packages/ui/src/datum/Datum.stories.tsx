import type { Meta, StoryObj } from '@storybook/react-vite'
import { assertColors } from '../storybook/token-color'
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
  play: ({ canvas }) => {
    assertColors(canvas.getByText('Prueba de sonido'), { color: 'color.ink' })
    assertColors(canvas.getByText('17:00'), { color: 'color.ink' })
  },
}

export const Link: Story = {
  args: {
    label: 'Dirección de la sala',
    value: 'Calle Mayor, 12, 01004 Vitoria-Gasteiz',
    link: { label: 'Abrir en el mapa', href: '/mapa' },
  },
  play: ({ canvas }) => {
    assertColors(canvas.getByText('Dirección de la sala'), {
      color: 'color.ink',
    })
    assertColors(canvas.getByText('Calle Mayor, 12, 01004 Vitoria-Gasteiz'), {
      color: 'color.ink',
    })
    // The link is the one of its sheet: ink on no fill.
    const link = canvas.getByRole('link', { name: 'Abrir en el mapa' })
    assertColors(link, { color: 'color.ink', backgroundColor: null })
  },
}
