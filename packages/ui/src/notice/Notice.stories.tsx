import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Notice } from './Notice'

// The pictogram comes from outside, as the photo says: a clock, drawn here in
// the colour of the text around it.
const clock = (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="6.5" />
    <path d="M10 5.5V10l3.5 2" />
  </svg>
)

const meta = {
  component: Notice,
  args: { kind: 'info', pictogram: clock, children: 'Un momento, por favor.' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Notice>

export default meta

type Story = StoryObj<typeof meta>

export const Info: Story = {
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status')
    await expect(status).toHaveTextContent('Un momento, por favor.')
  },
}

export const Tension: Story = {
  args: { kind: 'tension', children: 'El código caduca en un minuto.' },
}

export const Error: Story = {
  args: {
    kind: 'error',
    pictogram: undefined,
    children: 'Algo ha fallado. Vuelve a intentarlo.',
  },
  play: async ({ canvas }) => {
    const alert = canvas.getByRole('alert')
    await expect(alert).toHaveTextContent('Algo ha fallado.')
  },
}
