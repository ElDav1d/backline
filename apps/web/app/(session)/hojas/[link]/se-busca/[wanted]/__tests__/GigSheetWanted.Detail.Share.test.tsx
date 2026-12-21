import { navigation } from './setupTests'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickShare, deviceSharesNothing, deviceShares } from './helpers'
import { linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

afterEach(() => {
  deviceSharesNothing()
})

it('shares the link of the public page with what the device offers', async () => {
  const sent: unknown[] = []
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
