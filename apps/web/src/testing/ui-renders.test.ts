import { expect, it } from 'vitest'
import { type Component, writingDown } from './ui-renders.ts'

function Notice(props: Record<string, unknown>) {
  return `Aviso: ${String(props.text)}`
}

it('renders a component of the UI package as it is', () => {
  const written = new Set<string>()

  const rendered = writingDown(Notice as Component, written)({ text: 'Hecho' })

  expect(rendered).toBe('Aviso: Hecho')
})

it('writes down the props a test renders a component of the UI package with', () => {
  const written = new Set<string>()

  void writingDown(
    Notice as Component,
    written,
  )({
    text: 'Hecho',
    onClose: () => undefined,
    tone: undefined,
  })

  expect([...written]).toStrictEqual([
    JSON.stringify({
      component: 'Notice',
      props: { text: 'Hecho', onClose: true },
    }),
  ])
})
