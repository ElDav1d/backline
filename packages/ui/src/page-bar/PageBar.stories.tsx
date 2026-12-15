import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Button } from '../button/Button.tsx'
import { PageBarBottom, PageBarTop } from './PageBar.tsx'

const meta = {
  component: PageBarTop,
  args: { title: 'La hoja' },
} satisfies Meta<typeof PageBarTop>

export default meta

type Story = StoryObj<typeof meta>

export const TopBack: Story = {
  args: { back: { href: '#conciertos', name: 'Tus conciertos' } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Tus conciertos' }),
    ).toBeVisible()
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'La hoja' }),
    ).toBeVisible()
  },
}

export const TopNoBack: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'La hoja' }),
    ).toBeVisible()
  },
}

// A `transform` makes the fixed bar anchor to this box instead of the window,
// so that in the story it does not cover the rest of the page.
const Frame = ({ children }: { children: React.ReactNode }) => (
  <div style={{ transform: 'translate(0)', height: '8rem' }}>{children}</div>
)

export const BottomOneAction: Story = {
  render: () => (
    <Frame>
      <PageBarBottom>
        <Button variant="primary" waitingLabel="Guardando">
          Guardar
        </Button>
      </PageBarBottom>
    </Frame>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(canvas.getByRole('button', { name: 'Guardar' })).toHaveFocus()
  },
}

export const BottomTwoActions: Story = {
  render: () => (
    <Frame>
      <PageBarBottom>
        <Button variant="secondary" waitingLabel="Quitando">
          Quitar
        </Button>
        <Button variant="primary" waitingLabel="Guardando">
          Guardar
        </Button>
      </PageBarBottom>
    </Frame>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()

    await expect(canvas.getByRole('button', { name: 'Quitar' })).toHaveFocus()
  },
}
