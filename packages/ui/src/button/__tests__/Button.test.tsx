// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Button } from '../Button'
import { clickButton, pressKeyOnButton } from './helpers'

afterEach(cleanup)

it('calls what it was given when the secondary button is pressed', async () => {
  const onPress = vi.fn()
  render(
    <Button variant="secondary" onPress={onPress}>
      Añadir
    </Button>,
  )

  await clickButton('Añadir')

  expect(onPress).toHaveBeenCalledOnce()
})

it.each(['{Enter}', ' '])('is pressed with the keyboard: "%s"', async (key) => {
  const onPress = vi.fn()
  render(
    <Button variant="secondary" onPress={onPress}>
      Añadir
    </Button>,
  )

  await pressKeyOnButton('Añadir', key)

  expect(onPress).toHaveBeenCalledOnce()
})

it('sends the form it is in when the primary button is pressed', async () => {
  const onSubmit = vi.fn((submitted: React.SyntheticEvent) => {
    submitted.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="primary" type="submit" waiting={false} waitingLabel="…">
        Enviar
      </Button>
    </form>,
  )

  await clickButton('Enviar')

  expect(onSubmit).toHaveBeenCalledOnce()
})

it('says what is happening instead of its label while it waits', () => {
  render(
    <Button variant="primary" type="submit" waiting waitingLabel="Enviando…">
      Enviar
    </Button>,
  )

  const button = screen.getByRole('button', { name: 'Enviando…' })
  expect(button.getAttribute('aria-disabled')).toBe('true')
})

it('announces the wait to a screen reader', () => {
  render(
    <Button variant="primary" type="submit" waiting waitingLabel="Enviando…">
      Enviar
    </Button>,
  )

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('Enviando…')
})

it('does not send the form again while it waits', async () => {
  const onSubmit = vi.fn((submitted: React.SyntheticEvent) => {
    submitted.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="primary" type="submit" waiting waitingLabel="Enviando…">
        Enviar
      </Button>
    </form>,
  )

  await clickButton('Enviando…')

  expect(onSubmit).not.toHaveBeenCalled()
})

it('says what is happening instead of its label while the secondary button waits', () => {
  render(
    <Button
      variant="secondary"
      onPress={vi.fn()}
      waiting
      waitingLabel="Enviando…"
    >
      Enviar otro
    </Button>,
  )

  const button = screen.getByRole('button', { name: 'Enviando…' })
  expect(button.getAttribute('aria-disabled')).toBe('true')
})

it('announces the wait of the secondary button to a screen reader', () => {
  render(
    <Button
      variant="secondary"
      onPress={vi.fn()}
      waiting
      waitingLabel="Enviando…"
    >
      Enviar otro
    </Button>,
  )

  const status = screen.getByRole('status')
  expect(status.textContent).toBe('Enviando…')
})

it('does not call what it was given while the secondary button waits', async () => {
  const onPress = vi.fn()
  render(
    <Button
      variant="secondary"
      onPress={onPress}
      waiting
      waitingLabel="Enviando…"
    >
      Enviar otro
    </Button>,
  )

  await clickButton('Enviando…')

  expect(onPress).not.toHaveBeenCalled()
})

it('sends the form it is in when the button of danger is pressed', async () => {
  const onSubmit = vi.fn((submitted: React.SyntheticEvent) => {
    submitted.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="danger" type="submit" waiting={false} waitingLabel="…">
        Cerrar
      </Button>
    </form>,
  )

  await clickButton('Cerrar')

  expect(onSubmit).toHaveBeenCalledOnce()
})

it('says what is happening instead of its label while the button of danger waits', () => {
  render(
    <Button variant="danger" type="submit" waiting waitingLabel="Cerrando…">
      Cerrar
    </Button>,
  )

  const button = screen.getByRole('button', { name: 'Cerrando…' })
  expect(button.getAttribute('aria-disabled')).toBe('true')
})

it('takes its description from the sentence it is given', () => {
  render(
    <>
      <p id="line">Se borra lo guardado</p>
      <Button variant="secondary" onPress={vi.fn()} describedBy="line">
        Salir
      </Button>
    </>,
  )

  const button = screen.getByRole('button', { name: 'Salir' })
  expect(button.getAttribute('aria-describedby')).toBe('line')
})
