import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { assertColors } from '../storybook/token-color'
import { Clock } from '../pictograms/Pictograms'
import { Notice } from './Notice'

const meta = {
  component: Notice,
  args: {
    kind: 'info',
    pictogram: <Clock />,
    children: 'Un momento, por favor.',
  },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Notice>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet, by kind. The box is the parent of the text, and
// the pictogram is the first child of the box. Information has no border: its
// place is kept with padding.
function assertKind(
  text: HTMLElement,
  colors: {
    text: string
    pictogram: string
    fill: string | null
    border?: string
  },
) {
  const box = text.parentElement
  const pictogram = box?.firstElementChild
  if (!box || !pictogram)
    throw new globalThis.Error('El aviso no tiene su caja')
  assertColors(text, { color: colors.text })
  assertColors(pictogram, { color: colors.pictogram })
  assertColors(box, {
    backgroundColor: colors.fill,
    ...(colors.border === undefined ? {} : { borderTopColor: colors.border }),
  })
}

export const Info: Story = {
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status')
    await expect(status).toHaveTextContent('Un momento, por favor.')
    const text = canvas.getByText('Un momento, por favor.')
    assertKind(text, { text: 'color.ink', pictogram: 'color.ink', fill: null })
  },
}

export const Tension: Story = {
  args: { kind: 'tension', children: 'El código caduca en un minuto.' },
  play: ({ canvas }) => {
    const text = canvas.getByText('El código caduca en un minuto.')
    assertKind(text, {
      text: 'color.ink',
      pictogram: 'color.tension',
      fill: null,
      border: 'color.tension',
    })
  },
}

export const Error: Story = {
  args: {
    kind: 'error',
    pictogram: undefined,
    children: 'Algo ha fallado. Vuelve a intentarlo.',
  },
  play: async ({ canvas }) => {
    const alert = canvas.getByRole('alert')
    await expect(alert).toHaveTextContent('Algo ha fallado.')
    const text = canvas.getByText('Algo ha fallado. Vuelve a intentarlo.')
    assertKind(text, {
      text: 'color.on-tension',
      pictogram: 'color.on-tension',
      fill: 'color.tension-fill',
      border: 'color.on-tension',
    })
  },
}
