import type { Meta, StoryObj } from '@storybook/react-vite'
import { BoardView } from './BoardView'

const meta = {
  component: BoardView,
  args: {
    board: {
      city: 'Vitoria-Gasteiz',
      rows: [
        {
          id: 1,
          piece: 'Pantalla de bajo 4×10',
          dayAndVenue: 'Sábado 19 de diciembre, en La sala',
          href: '/se-busca/1',
        },
        {
          id: 2,
          piece:
            'Amplificador de guitarra a válvulas, con su pedal de dos botones',
          dayAndVenue: 'Miércoles 30 de diciembre',
          href: '/se-busca/2',
        },
      ],
    },
    titleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BoardView>

export default meta

type Story = StoryObj<typeof meta>

export const Open: Story = {}

export const Empty: Story = { args: { board: null } }
