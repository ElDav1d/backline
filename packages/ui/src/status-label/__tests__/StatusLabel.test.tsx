// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { StatusLabel } from '../StatusLabel'

afterEach(cleanup)

it('says its word', () => {
  render(
    <StatusLabel
      level="pending"
      pictogram={<svg data-shape="clock" />}
      word="Sin reconfirmar"
    />,
  )

  const word = screen.getByText('Sin reconfirmar')
  expect(word).toBeTruthy()
})

it('hides its pictogram from a screen reader', () => {
  render(
    <StatusLabel
      level="urgent"
      pictogram={<svg data-shape="cross" />}
      word="Cancelado"
    />,
  )

  const box = screen.getByText('Cancelado').parentElement
  expect(box?.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
})

it.each(['none', 'solved', 'pending', 'urgent'] as const)(
  'tells its level %s in an attribute',
  (level) => {
    render(<StatusLabel level={level} pictogram={<svg />} word="Cerrado" />)

    const box = screen.getByText('Cerrado').parentElement
    expect(box?.getAttribute('data-level')).toBe(level)
  },
)
