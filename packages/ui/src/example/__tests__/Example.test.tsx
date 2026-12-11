// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Example } from '../Example.tsx'
import { clickSave, pressEnterOnSave } from './helpers.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('tells its owner when the person clicks it', async () => {
  const onPress = vi.fn()
  render(<Example label="Guardar" onPress={onPress} />)

  await clickSave()

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('tells its owner when the person activates it with the keyboard', async () => {
  const onPress = vi.fn()
  render(<Example label="Guardar" onPress={onPress} />)

  await pressEnterOnSave()

  expect(onPress).toHaveBeenCalledTimes(1)
})
