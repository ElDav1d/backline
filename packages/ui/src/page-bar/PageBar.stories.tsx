import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Button } from '../button/Button'
import { PageBarBottom, PageBarTop } from './PageBar'

const meta = {
  component: PageBarTop,
  args: { title: 'Crear la hoja' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageBarTop>

export default meta

type Story = StoryObj<typeof meta>

export const TopBack: Story = {
  args: { back: { href: '#', name: 'Tus conciertos' } },
  play: async ({ canvas }) => {
    const back = canvas.getByRole('link', { name: 'Tus conciertos' })
    await expect(back).toHaveAttribute('href', '#')
  },
}

export const TopNoBack: Story = {
  play: async ({ canvas }) => {
    const title = canvas.getByRole('heading', { level: 1 })
    await expect(title).toHaveTextContent('Crear la hoja')
  },
}

export const BottomOneAction: Story = {
  render: () => (
    <PageBarBottom label="Acciones">
      <Button variant="primary" type="button" waiting={false} waitingLabel="…">
        Crear la hoja
      </Button>
    </PageBarBottom>
  ),
}

export const BottomTwoActions: Story = {
  render: () => (
    <PageBarBottom label="Acciones">
      <Button variant="primary" type="button" waiting={false} waitingLabel="…">
        Guardar
      </Button>
      <Button variant="secondary" onPress={() => undefined}>
        Quitar
      </Button>
    </PageBarBottom>
  ),
}
