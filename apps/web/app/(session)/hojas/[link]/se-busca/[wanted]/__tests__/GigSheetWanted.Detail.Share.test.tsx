import { navigation } from './setupTests'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickShare,
  deviceIsAComputer,
  deviceIsAPhone,
  deviceIsUnknown,
  deviceShares,
  deviceSharesNothing,
  pressShareWithTheKeyboard,
} from './helpers'
import { linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

afterEach(() => {
  deviceSharesNothing()
  deviceIsUnknown()
})

it('shares the link of the public page with what a phone offers', async () => {
  const sent: unknown[] = []
  deviceIsAPhone()
  deviceShares(sent)
  render(<Page />)

  await clickShare()

  await waitFor(() => {
    expect(sent).toEqual([{ url: `${window.location.origin}/se-busca/7` }])
  })
})

it('copies the link and says so when the device offers nothing to share with', async () => {
  deviceSharesNothing()
  render(<Page />)

  await clickShare()

  await waitFor(() => {
    const said = screen
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(said).toContain('Enlace copiado.')
  })
  const copied = await navigator.clipboard.readText()
  expect(copied).toBe(`${window.location.origin}/se-busca/7`)
})

it('copies the link and says so on a computer, even if its browser offers a share menu', async () => {
  const sent: unknown[] = []
  deviceIsAComputer()
  deviceShares(sent)
  render(<Page />)

  await clickShare()

  await waitFor(() => {
    const said = screen
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(said).toContain('Enlace copiado.')
  })
  const copied = await navigator.clipboard.readText()
  expect(copied).toBe(`${window.location.origin}/se-busca/7`)
  expect(sent).toEqual([])
})

it('keeps the focus on the button after copying the link with the keyboard', async () => {
  deviceIsAComputer()
  deviceShares([])
  render(<Page />)

  await pressShareWithTheKeyboard()

  await waitFor(() => {
    const said = screen
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(said).toContain('Enlace copiado.')
  })
  const shareButton = screen.getByRole('button', {
    name: 'Compartir el enlace',
  })
  expect(shareButton).toHaveFocus()
})
