import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Check, Clock, Cross } from '../pictograms/Pictograms'
import { assertColors } from '../storybook/token-color'
import { StatusLabel } from './StatusLabel'

const meta = {
  component: StatusLabel,
  args: { level: 'none', pictogram: <Check />, word: 'Cubierta' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof StatusLabel>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet, by level. The box is the parent of the word, and
// the pictogram is the first child of the box and takes the colour of the word.
function assertLevel(
  word: HTMLElement,
  colors: { word: string; fill: string | null; border?: string },
) {
  const box = word.parentElement
  const pictogram = box?.firstElementChild
  if (!box || !pictogram)
    throw new globalThis.Error('La etiqueta no tiene su caja')
  assertColors(word, { color: colors.word })
  assertColors(pictogram, { color: colors.word })
  assertColors(box, {
    backgroundColor: colors.fill,
    ...(colors.border === undefined ? {} : { borderTopColor: colors.border }),
  })
}

export const None: Story = {
  play: ({ canvas }) => {
    assertLevel(canvas.getByText('Cubierta'), {
      word: 'color.ink',
      fill: null,
    })
  },
}

export const Solved: Story = {
  args: { level: 'solved', word: 'Reconfirmado' },
  play: ({ canvas }) => {
    assertLevel(canvas.getByText('Reconfirmado'), {
      word: 'color.calm',
      fill: null,
    })
  },
}

export const Pending: Story = {
  args: { level: 'pending', pictogram: <Clock />, word: 'Sin reconfirmar' },
  play: ({ canvas }) => {
    assertLevel(canvas.getByText('Sin reconfirmar'), {
      word: 'color.tension',
      fill: null,
      border: 'color.tension',
    })
  },
}

export const Urgent: Story = {
  args: { level: 'urgent', pictogram: <Cross />, word: 'Cancelado' },
  play: async ({ canvas }) => {
    const word = canvas.getByText('Cancelado')
    await expect(word).toBeVisible()
    assertLevel(word, {
      word: 'color.on-tension',
      fill: 'color.tension-fill',
      border: 'color.on-tension',
    })
  },
}
