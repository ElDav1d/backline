import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Clock } from '../pictograms/Pictograms'
import { StatusLabel } from '../status-label/StatusLabel'
import { assertColors } from '../storybook/token-color'
import { ListRow } from './ListRow'

// The row goes inside a `ul`, the one of whoever uses it: without it the
// accessibility check fails.
const meta = {
  component: ListRow,
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
  args: {
    title: 'Pantalla de bajo',
    href: '/hojas/link-a/piezas/1',
    onGo: fn(),
    datum: 'Se responde hasta el sábado 12',
    label: <StatusLabel level="pending" pictogram={<Clock />} word="Abierto" />,
  },
} satisfies Meta<typeof ListRow>

export default meta

type Story = StoryObj<typeof meta>

// The colours of the sheet: the title, the datum, the arrow and the line under
// the row are ink, on no fill. The pressed state is not read: the story presses
// with events that the browser does not take for a press, so `:active` never
// matches and its colours cannot be seen.
function assertRow(row: HTMLElement, title: HTMLElement, datum: HTMLElement) {
  assertColors(row, { backgroundColor: null, borderBottomColor: 'color.ink' })
  assertColors(title, { color: 'color.ink' })
  assertColors(datum, { color: 'color.ink' })
}

export const LinkRest: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const title = canvas.getByRole('link', { name: 'Pantalla de bajo' })
    const arrow = title.nextElementSibling
    if (!arrow) throw new globalThis.Error('La fila no tiene su flecha')
    assertRow(
      canvas.getByRole('listitem'),
      title,
      canvas.getByText('Se responde hasta el sábado 12'),
    )
    assertColors(arrow, { color: 'color.ink' })

    await userEvent.click(title)

    await expect(args.onGo).toHaveBeenCalledOnce()
    title.blur()
  },
}

// The focus ring is drawn around the whole row when the keyboard puts the focus
// on its link.
export const LinkFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const row = canvas.getByRole('listitem')
    const title = canvas.getByRole('link', { name: 'Pantalla de bajo' })
    await expect(title).toHaveFocus()
    assertRow(row, title, canvas.getByText('Se responde hasta el sábado 12'))
    assertColors(row, { outlineColor: 'color.ink' })
  },
}

export const LinkPressed: Story = {
  play: async ({ canvas, userEvent }) => {
    const title = canvas.getByRole('link', { name: 'Pantalla de bajo' })
    await userEvent.pointer({ keys: '[MouseLeft>]', target: title })
    await expect(title).toHaveAttribute('href', '/hojas/link-a/piezas/1')
  },
}

export const LinkPressedFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const title = canvas.getByRole('link', { name: 'Pantalla de bajo' })
    await userEvent.pointer({ keys: '[MouseLeft>]', target: title })
    await expect(title).toHaveFocus()
  },
}

export const LinkNoLabelRest: Story = {
  args: {
    href: '/se-busca/1',
    onGo: undefined,
    datum: 'Sábado 19 de diciembre, en La sala',
    label: undefined,
  },
  play: ({ canvas }) => {
    assertRow(
      canvas.getByRole('listitem'),
      canvas.getByRole('link', { name: 'Pantalla de bajo' }),
      canvas.getByText('Sábado 19 de diciembre, en La sala'),
    )
  },
}

export const PlainRest: Story = {
  args: { href: undefined, onGo: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument()
    assertRow(
      canvas.getByRole('listitem'),
      canvas.getByText('Pantalla de bajo'),
      canvas.getByText('Se responde hasta el sábado 12'),
    )
  },
}
