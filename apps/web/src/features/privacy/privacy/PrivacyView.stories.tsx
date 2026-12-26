import type { Meta, StoryObj } from '@storybook/react-vite'
import { PrivacyView } from './PrivacyView'

const meta = {
  component: PrivacyView,
  args: { titleRef: { current: null } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PrivacyView>

export default meta

type Story = StoryObj<typeof meta>

export const Rest: Story = {}
