// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Notice } from '../Notice'

afterEach(cleanup)

it('announces an error as an alert', () => {
  render(<Notice kind="error">Algo ha fallado.</Notice>)

  const alert = screen.getByRole('alert')
  expect(alert.textContent).toBe('Algo ha fallado.')
})

it.each(['info', 'tension'] as const)(
  'announces the kind %s as a status, not as an alert',
  (kind) => {
    render(<Notice kind={kind}>Ha pasado algo.</Notice>)

    const status = screen.getByRole('status')
    const alert = screen.getByRole('alert')
    expect(status.textContent).toBe('Ha pasado algo.')
    expect(alert.textContent).toBe('')
  },
)

it('has its regions in the page before there is a text', () => {
  render(<Notice kind="error" />)

  const alert = screen.getByRole('alert')
  const status = screen.getByRole('status')
  expect(alert.textContent).toBe('')
  expect(status.textContent).toBe('')
})

it('shows the pictogram it is given, hidden from a screen reader', () => {
  render(
    <Notice kind="info" pictogram={<svg data-shape="clock" />}>
      Un momento.
    </Notice>,
  )

  const status = screen.getByRole('status')
  const box = status.firstElementChild
  const pictogram = box?.firstElementChild
  expect(pictogram?.getAttribute('aria-hidden')).toBe('true')
  expect(pictogram?.firstElementChild?.tagName).toBe('svg')
})
