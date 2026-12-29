import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
import { PageHeader } from './PageHeader'

const meta = {
  component: PageHeader,
  args: { href: '#', label: 'noroadie, tus conciertos' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const brand = canvas.getByRole('link', {
      name: 'noroadie, tus conciertos',
    })
    await expect(brand).toBeVisible()
    // The sheet: the header is of the surface; the letters and the ring of the
    // logo, of calm; the face and the pointer of the knob, of the brand.
    const header = brand.parentElement
    const drawing = brand.firstElementChild
    if (!header || !drawing) throw new globalThis.Error('Falta la cabecera')
    const shapes = Array.from(drawing.children)
    const letter = shapes.at(0)
    const face = shapes.find((shape) => shape.tagName === 'circle')
    const pointer = shapes.at(-1)
    if (!letter || !face || !pointer)
      throw new globalThis.Error('Falta el logotipo')
    assertColors(header, { backgroundColor: 'color.surface' })
    assertColors(letter, { fill: 'color.calm' })
    assertColors(face, { fill: 'color.brand-face' })
    assertColors(pointer, { fill: 'color.brand-pointer' })
  },
}
