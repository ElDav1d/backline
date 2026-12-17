// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { TextField } from '../TextField'
import { typeInField } from './helpers'

afterEach(cleanup)

it('takes its accessible name from its label', () => {
  render(<TextField label="Sala" value="" onChange={vi.fn()} />)

  const field = screen.getByRole('textbox', { name: 'Sala' })
  expect(field).toBeTruthy()
})

it('shows the value it is given', () => {
  render(<TextField label="Sala" value="Venue A" onChange={vi.fn()} />)

  const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Sala' })
  expect(field.value).toBe('Venue A')
})

it('says what was typed, each time', async () => {
  const onChange = vi.fn()
  render(<TextField label="Sala" value="" onChange={onChange} />)

  await typeInField('Sala', 'ab')

  expect(onChange.mock.calls).toEqual([['a'], ['b']])
})

it('shows the example while it is empty', () => {
  render(
    <TextField
      label="Sala"
      placeholder="Por ejemplo, la sala de siempre"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByPlaceholderText('Por ejemplo, la sala de siempre')
  expect(field).toBeTruthy()
})

it('says its error in text next to the box, and marks the box as invalid', () => {
  render(
    <TextField
      label="Sala"
      value=""
      onChange={vi.fn()}
      error="Escribe el nombre de la sala."
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Sala' })
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(field.getAttribute('aria-describedby')).toBeTruthy()
  const message = screen.getByText('Escribe el nombre de la sala.')
  expect(message.parentElement?.id).toBe(field.getAttribute('aria-describedby'))
})

it('is not invalid without an error', () => {
  render(<TextField label="Sala" value="" onChange={vi.fn()} />)

  const field = screen.getByRole('textbox', { name: 'Sala' })
  expect(field.getAttribute('aria-invalid')).toBeNull()
})

it('asks for the numeric keyboard and a one-time code in the code variant', () => {
  render(
    <TextField label="Código" variant="code" value="" onChange={vi.fn()} />,
  )

  const field = screen.getByRole('textbox', { name: 'Código' })
  expect(field.getAttribute('inputmode')).toBe('numeric')
  expect(field.getAttribute('autocomplete')).toBe('one-time-code')
})

it.each(['email', 'tel'] as const)(
  'is a field of type %s when asked',
  (type) => {
    render(<TextField label="Dato" type={type} value="" onChange={vi.fn()} />)

    const field = screen.getByLabelText('Dato')
    expect(field.getAttribute('type')).toBe(type)
  },
)
