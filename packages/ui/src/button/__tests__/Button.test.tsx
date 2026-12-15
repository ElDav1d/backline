// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Button } from '../Button.tsx'
import { clickSave, pressEnterOnSave, pressSpaceOnSave } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('tells its owner when the person clicks it', async () => {
  const onPress = vi.fn()
  render(
    <Button variant="primary" onPress={onPress} waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  await clickSave()

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('tells its owner when the person presses Enter on it', async () => {
  const onPress = vi.fn()
  render(
    <Button variant="primary" onPress={onPress} waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  await pressEnterOnSave()

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('tells its owner when the person presses Space on it', async () => {
  const onPress = vi.fn()
  render(
    <Button variant="secondary" onPress={onPress} waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  await pressSpaceOnSave()

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('gives the button its label as the accessible name', () => {
  render(
    <Button variant="primary" waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  const saveButton = screen.queryByRole('button', { name: 'Guardar' })

  expect(saveButton).not.toBeNull()
})

it('does not submit a form when it is a plain button', async () => {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
    event.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="primary" waitingLabel="Guardando…">
        Guardar
      </Button>
    </form>,
  )

  await clickSave()

  expect(onSubmit).not.toHaveBeenCalled()
})

it('submits its form when it is a submit button', async () => {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
    event.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="primary" type="submit" waitingLabel="Guardando…">
        Guardar
      </Button>
    </form>,
  )

  await clickSave()

  expect(onSubmit).toHaveBeenCalledTimes(1)
})

it('shows the waiting label as its name and says it is unavailable when waiting', () => {
  render(
    <Button variant="primary" waiting waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  const waitingButton = screen.getByRole('button', { name: 'Guardando…' })

  expect(waitingButton.getAttribute('aria-disabled')).toBe('true')
  expect(waitingButton.hasAttribute('disabled')).toBe(false)
})

it('does not tell its owner about a click when waiting', async () => {
  const onPress = vi.fn()
  render(
    <Button
      variant="primary"
      waiting
      onPress={onPress}
      waitingLabel="Guardando…"
    >
      Guardar
    </Button>,
  )

  await clickSave()

  expect(onPress).not.toHaveBeenCalled()
})

it('does not tell its owner about the keyboard when waiting', async () => {
  const onPress = vi.fn()
  render(
    <Button
      variant="primary"
      waiting
      onPress={onPress}
      waitingLabel="Guardando…"
    >
      Guardar
    </Button>,
  )

  await pressEnterOnSave()

  expect(onPress).not.toHaveBeenCalled()
})

it('does not submit its form when waiting', async () => {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
    event.preventDefault()
  })
  render(
    <form onSubmit={onSubmit}>
      <Button variant="primary" type="submit" waiting waitingLabel="Guardando…">
        Guardar
      </Button>
    </form>,
  )

  await clickSave()

  expect(onSubmit).not.toHaveBeenCalled()
})

it('keeps its status region empty when not waiting', () => {
  render(
    <Button variant="primary" waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  const status = screen.getByRole('status')

  expect(status.textContent).toBe('')
})

it('says the waiting label in its status region when waiting', () => {
  render(
    <Button variant="primary" waiting waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  const status = screen.getByRole('status')

  expect(status.textContent).toBe('Guardando…')
})

it('keeps its status region outside the button', () => {
  render(
    <Button variant="primary" waiting waitingLabel="Guardando…">
      Guardar
    </Button>,
  )

  const status = screen.getByRole('status')
  const waitingButton = screen.getByRole('button', { name: 'Guardando…' })

  expect(waitingButton.contains(status)).toBe(false)
})
