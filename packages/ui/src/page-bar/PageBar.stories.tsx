import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Button } from '../button/Button'
import { assertColors } from '../storybook/token-color'
import { PageBarBottom, PageBarTop } from './PageBar'

const meta = {
  component: PageBarTop,
  args: { title: 'Añadir un concierto' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageBarTop>

export default meta

type Story = StoryObj<typeof meta>

export const TopBack: Story = {
  args: { back: { href: '#', name: 'Tus conciertos' } },
  play: async ({ canvas }) => {
    const back = canvas.getByRole('link', { name: 'Tus conciertos' })
    await expect(back).toHaveAttribute('href', '#')
    // The sheet: the way back and the title are ink, on the surface.
    const title = canvas.getByRole('heading', { level: 1 })
    assertColors(back, { color: 'color.ink' })
    assertColors(title, { color: 'color.ink' })
  },
}

export const TopNoBack: Story = {
  play: async ({ canvas }) => {
    const title = canvas.getByRole('heading', { level: 1 })
    await expect(title).toHaveTextContent('Añadir un concierto')
    assertColors(title, { color: 'color.ink' })
  },
}

// The bottom bar is of the surface, with a line of ink over it.
function assertBottom(canvas: {
  getByRole: (role: 'group', options: { name: string }) => HTMLElement
}) {
  const bar = canvas.getByRole('group', { name: 'Acciones' })
  assertColors(bar, {
    backgroundColor: 'color.surface',
    borderTopColor: 'color.ink',
  })
}

export const BottomOneAction: Story = {
  play: ({ canvas }) => {
    assertBottom(canvas)
  },
  render: () => (
    <PageBarBottom label="Acciones">
      <Button variant="primary" type="button" waiting={false} waitingLabel="…">
        Añadir un concierto
      </Button>
    </PageBarBottom>
  ),
}

export const BottomTwoActions: Story = {
  play: ({ canvas }) => {
    assertBottom(canvas)
  },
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
