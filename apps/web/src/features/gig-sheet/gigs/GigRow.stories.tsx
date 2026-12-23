import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { GigRowShown } from '../model/gigs-shown'
import { GigRow } from './GigRow'

const covered: GigRowShown = {
  link: 'link-a',
  href: '/hojas/link-a',
  title: 'Vitoria-Gasteiz',
  titleVoice: 'city',
  day: 'Viernes 8 de enero',
  venue: 'Venue A',
  datum: '5 de 5 resueltas',
  label: { kind: 'solved', word: 'Todo resuelto' },
}

const meta = {
  component: GigRow,
  args: { gig: covered, onGo: fn() },
  parameters: { layout: 'padded' },
  // The row is an item of the list of whoever uses it.
  decorators: [
    (Story) => (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof GigRow>

export default meta

type Story = StoryObj<typeof meta>

export const Covered: Story = {}

export const Missing: Story = {
  args: {
    gig: {
      ...covered,
      datum: '4 de 5 resueltas',
      label: { kind: 'missing', word: 'Falta 1' },
    },
  },
}

export const NoPieces: Story = {
  args: { gig: { ...covered, datum: 'Todavía sin piezas', label: null } },
}

export const Past: Story = {
  args: { gig: { ...covered, label: null } },
}

export const ToMark: Story = {
  args: {
    gig: {
      ...covered,
      datum: '¿Cumplió Juan?',
      label: { kind: 'unmarked', word: 'Sin marcar' },
    },
  },
}

export const NoCity: Story = {
  args: {
    gig: {
      ...covered,
      title: 'Venue A',
      titleVoice: 'subheading',
      venue: null,
    },
  },
}

export const LongCity: Story = {
  args: {
    gig: {
      ...covered,
      title: 'Villanueva de la Serena de los Caballeros del Camino Real',
      datum: '4 de 5 resueltas',
      label: { kind: 'missing', word: 'Falta 1' },
    },
  },
}

export const Focus: Story = {
  play: ({ canvas }) => {
    canvas.getByRole('link', { name: 'Vitoria-Gasteiz' }).focus()
  },
}
