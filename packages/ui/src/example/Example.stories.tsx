import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Example } from './Example.tsx'

const meta = {
  component: Example,
  args: { label: 'Guardar', onPress: fn() },
} satisfies Meta<typeof Example>

export default meta

type Story = StoryObj<typeof meta>

export const Rest: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Guardar' })

    await userEvent.click(button)

    await expect(args.onPress).toHaveBeenCalledOnce()
    // The story ends in the state it names: at rest, without the focus ring.
    button.blur()
  },
}
