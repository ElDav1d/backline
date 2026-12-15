import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { PageHeader } from './PageHeader.tsx'

const meta = {
  component: PageHeader,
  args: {
    href: '/',
    name: 'bookliner',
    label: 'bookliner, tus conciertos',
  },
} satisfies Meta<typeof PageHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const brand = canvas.getByRole('link', {
      name: 'bookliner, tus conciertos',
    })

    await expect(brand).toHaveAttribute('href', '/')
  },
}
