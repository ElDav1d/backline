import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Clock } from '../pictograms/Pictograms'
import { Notice } from './Notice'

const meta = {
  component: Notice,
  args: {
    kind: 'info',
    pictogram: <Clock />,
    children: 'Un momento, por favor.',
  },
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
