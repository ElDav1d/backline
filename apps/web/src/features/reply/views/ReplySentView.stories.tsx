import type { Meta, StoryObj } from '@storybook/react-vite'
import { ReplySentView } from './ReplySentView'

const meta = {
  component: ReplySentView,
  args: {
    email: 'ana@correo.es',
    backHref: '/se-busca/7',
    titleRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ReplySentView>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
