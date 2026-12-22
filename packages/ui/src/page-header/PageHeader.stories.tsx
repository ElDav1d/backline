import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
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
    // The sheet: the header is of the surface, and the brand, symbol and name,
    // of calm.
    const header = brand.parentElement
    const symbol = brand.firstElementChild
    const name = canvas.getByText('bookliner')
    if (!header || !symbol) throw new globalThis.Error('Falta la cabecera')
    assertColors(header, { backgroundColor: 'color.surface' })
    assertColors(symbol, { backgroundColor: 'color.calm' })
    assertColors(name, { color: 'color.calm' })
  },
}
