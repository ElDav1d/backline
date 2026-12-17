import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { PageHeader } from './PageHeader'

const meta = {
  component: PageHeader,
  args: { href: '#', name: 'bookliner', label: 'bookliner, tus conciertos' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const brand = canvas.getByRole('link', {
      name: 'bookliner, tus conciertos',
    })
    await expect(brand).toBeVisible()
  },
}
