import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Notice } from './Notice.tsx'

// A pictogram comes from outside, already drawn. This one is the clock.
const clock = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="10" cy="10" r="6.5" />
    <path d="M10 5.5V10l3.5 2" />
  </svg>
)

const meta = {
  component: Notice,
} satisfies Meta<typeof Notice>

export default meta

type Story = StoryObj<typeof meta>

export const Info: Story = {
  args: {
    kind: 'info',
    pictogram: clock,
    children: 'Guardado a las 17:02.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Guardado a las 17:02.',
    )
  },
}

export const Tension: Story = {
  args: {
    kind: 'tension',
    pictogram: clock,
    children: 'Quedan 2 días para la fecha límite.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Quedan 2 días para la fecha límite.',
    )
  },
}

export const Error: Story = {
  args: {
    kind: 'error',
    children:
      'No se ha podido guardar. Lo escrito sigue aquí: vuelve a intentarlo.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'No se ha podido guardar. Lo escrito sigue aquí: vuelve a intentarlo.',
    )
  },
}
