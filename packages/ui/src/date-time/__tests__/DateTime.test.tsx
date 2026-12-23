// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { DateTime } from '../DateTime'
import { pickInField } from './helpers'

afterEach(cleanup)

it('takes its accessible name from its label', () => {
  render(
    <DateTime
      kind="date"
      label="Día del concierto"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByLabelText('Día del concierto')
  expect(field.getAttribute('type')).toBe('date')
})

it('is a field of the system for a time in its time variant', () => {
  render(<DateTime kind="time" label="Apertura" value="" onChange={vi.fn()} />)

  const field = screen.getByLabelText('Apertura')
  expect(field.getAttribute('type')).toBe('time')
})

it('shows the value it is given', () => {
  render(
    <DateTime kind="time" label="Apertura" value="21:30" onChange={vi.fn()} />,
  )

  const field = screen.getByLabelText<HTMLInputElement>('Apertura')
  expect(field.value).toBe('21:30')
})

it('says the value that was picked', () => {
  const onChange = vi.fn()
  render(
    <DateTime
      kind="date"
      label="Día del concierto"
      value=""
      onChange={onChange}
    />,
  )

  pickInField('Día del concierto', '2026-12-19')

  expect(onChange.mock.calls).toEqual([['2026-12-19']])
})

it('says its error in text next to the box, and marks the box as invalid', () => {
  render(
    <DateTime
      kind="time"
      label="Recogida a las"
      value=""
      onChange={vi.fn()}
      error="Pon la hora de recogida."
    />,
  )

  const field = screen.getByLabelText('Recogida a las')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  const message = screen.getByText('Pon la hora de recogida.')
  expect(message.parentElement?.id).toBe(field.getAttribute('aria-describedby'))
})

it('is not invalid without an error', () => {
  render(<DateTime kind="time" label="Apertura" value="" onChange={vi.fn()} />)

  const field = screen.getByLabelText('Apertura')
  expect(field.getAttribute('aria-invalid')).toBeNull()
  expect(field.getAttribute('aria-describedby')).toBeNull()
})
