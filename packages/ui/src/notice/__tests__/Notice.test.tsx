// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Notice } from '../Notice.tsx'
import { findRegions } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const clock = <svg role="img" aria-label="Reloj" />

it('says an info notice in the status region', () => {
  render(
    <Notice kind="info" pictogram={clock}>
      Guardado a las 17:02.
    </Notice>,
  )

  const { statusRegion, alertRegion } = findRegions()

  expect(statusRegion.textContent).toBe('Guardado a las 17:02.')
  expect(alertRegion.textContent).toBe('')
})

it('says a tension notice in the status region', () => {
  render(
    <Notice kind="tension" pictogram={clock}>
      Quedan 2 días.
    </Notice>,
  )

  const { statusRegion, alertRegion } = findRegions()

  expect(statusRegion.textContent).toBe('Quedan 2 días.')
  expect(alertRegion.textContent).toBe('')
})

it('says an error notice in the alert region', () => {
  render(<Notice kind="error">No se ha podido guardar.</Notice>)

  const { statusRegion, alertRegion } = findRegions()

  expect(alertRegion.textContent).toBe('No se ha podido guardar.')
  expect(statusRegion.textContent).toBe('')
})

it('keeps both regions in the page, empty, when there is no text', () => {
  render(<Notice kind="error" />)

  const { statusRegion, alertRegion } = findRegions()

  expect(statusRegion.textContent).toBe('')
  expect(alertRegion.textContent).toBe('')
})

it('hides the pictogram it is given from a screen reader', () => {
  render(
    <Notice kind="info" pictogram={clock}>
      Guardado a las 17:02.
    </Notice>,
  )

  const reachablePictogram = screen.queryByRole('img', { name: 'Reloj' })
  const hiddenPictogram = screen.getByRole('img', {
    name: 'Reloj',
    hidden: true,
  })

  expect(reachablePictogram).toBeNull()
  expect(hiddenPictogram).not.toBeNull()
})
