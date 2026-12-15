// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { TextField } from '../TextField.tsx'
import { pasteInField, tabToField, typeInField } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('names the field with its label', () => {
  render(<TextField label="Qué pieza es" value="" onChange={vi.fn()} />)

  const field = screen.queryByRole('textbox', { name: 'Qué pieza es' })

  expect(field).not.toBeNull()
})

it('shows the value it is given', () => {
  render(
    <TextField label="Qué pieza es" value="Amplificador" onChange={vi.fn()} />,
  )

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })

  expect(field).toHaveProperty('value', 'Amplificador')
})

it('tells its owner what the person types', async () => {
  const onChange = vi.fn()
  render(<TextField label="Qué pieza es" value="" onChange={onChange} />)

  await typeInField(/qué pieza es/i, 'a')

  expect(onChange).toHaveBeenCalledWith('a')
})

it('gives the person the focus with the tab key', async () => {
  render(<TextField label="Qué pieza es" value="" onChange={vi.fn()} />)

  await tabToField()

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })
  expect(document.activeElement).toBe(field)
})

it('does not use the placeholder as the name', () => {
  render(
    <TextField
      label="Qué pieza es"
      placeholder="Por ejemplo, ampli de bajo"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })

  expect(field.getAttribute('placeholder')).toBe('Por ejemplo, ampli de bajo')
})

it('is not invalid when it has no error', () => {
  render(<TextField label="Qué pieza es" value="" onChange={vi.fn()} />)

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })

  expect(field.getAttribute('aria-invalid')).toBeNull()
})

it('marks the field invalid when it has an error', () => {
  render(
    <TextField
      label="Qué pieza es"
      value=""
      onChange={vi.fn()}
      error="Escribe qué pieza es."
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })

  expect(field.getAttribute('aria-invalid')).toBe('true')
})

it('describes the field with its error', () => {
  render(
    <TextField
      label="Qué pieza es"
      value=""
      onChange={vi.fn()}
      error="Escribe qué pieza es."
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Qué pieza es' })

  const message = screen.getByText('Escribe qué pieza es.')
  expect(field.getAttribute('aria-describedby')).toBe(message.parentElement?.id)
})

it('does not announce the error as an alert', () => {
  render(
    <TextField
      label="Qué pieza es"
      value=""
      onChange={vi.fn()}
      error="Escribe qué pieza es."
    />,
  )

  const alert = screen.queryByRole('alert')

  expect(alert).toBeNull()
})

it('asks for the email keyboard when its type is email', () => {
  render(
    <TextField label="Tu correo" type="email" value="" onChange={vi.fn()} />,
  )

  const field = screen.getByRole('textbox', { name: 'Tu correo' })

  expect(field.getAttribute('type')).toBe('email')
})

it('passes the autocomplete it is given', () => {
  render(
    <TextField
      label="Tu correo"
      autoComplete="email"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Tu correo' })

  expect(field.getAttribute('autocomplete')).toBe('email')
})

it('asks for the numeric keyboard and the system code when it is a code', () => {
  render(
    <TextField
      label="Código de 6 cifras"
      variant="code"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Código de 6 cifras' })

  expect(field.getAttribute('inputmode')).toBe('numeric')
  expect(field.getAttribute('autocomplete')).toBe('one-time-code')
})

it('takes no more than six characters when it is a code', () => {
  render(
    <TextField
      label="Código de 6 cifras"
      variant="code"
      value=""
      onChange={vi.fn()}
    />,
  )

  const field = screen.getByRole('textbox', { name: 'Código de 6 cifras' })

  expect(field.getAttribute('maxlength')).toBe('6')
})

it('tells its owner the code the person pastes', async () => {
  const onChange = vi.fn()
  render(
    <TextField
      label="Código de 6 cifras"
      variant="code"
      value=""
      onChange={onChange}
    />,
  )

  await pasteInField(/código de 6 cifras/i, '482015')

  expect(onChange).toHaveBeenCalledWith('482015')
})
