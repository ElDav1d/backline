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

it('announces a change of the text when it is not asked to keep quiet', () => {
  const { rerender } = render(<Notice kind="info">A las 12:40.</Notice>)

  rerender(<Notice kind="info">A las 12:41.</Notice>)

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('A las 12:41.')
  expect(status.hasAttribute('aria-live')).toBe(false)
})

it('keeps quiet a change of the text alone when it is asked to', () => {
  const { rerender } = render(
    <Notice kind="info" quietTextChange>
      A las 12:40.
    </Notice>,
  )

  rerender(
    <Notice kind="info" quietTextChange>
      A las 12:41.
    </Notice>,
  )

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('A las 12:41.')
  expect(status.getAttribute('aria-live')).toBe('off')
})

it('announces a change of kind even when it is asked to keep quiet', () => {
  const { rerender } = render(
    <Notice kind="info" quietTextChange>
      A las 12:40.
    </Notice>,
  )

  rerender(
    <Notice kind="tension" quietTextChange>
      Sin conexión.
    </Notice>,
  )

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('Sin conexión.')
  expect(status.hasAttribute('aria-live')).toBe(false)
})

it('announces a text that appears even when it is asked to keep quiet', () => {
  const { rerender } = render(<Notice kind="info" quietTextChange />)

  rerender(
    <Notice kind="info" quietTextChange>
      A las 12:40.
    </Notice>,
  )

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('A las 12:40.')
  expect(status.hasAttribute('aria-live')).toBe(false)
})
