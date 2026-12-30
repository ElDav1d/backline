import './setupTests'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, render, screen } from '@/testing/render'
import Page from '../page'
import { typeIn } from './helpers'

const leave = vi.fn()

// Leaving loads another page, so that nothing in memory is left: jsdom does
// not load pages.
beforeEach(() => {
  const { href, origin, pathname, search } = window.location
  vi.stubGlobal('location', {
    href,
    origin,
    pathname,
    search,
    replace: leave,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('stops showing what was written when the session closes in another tab', async () => {
  render(<Page />)
  await typeIn(/^dirección$/i, 'Calle Mayor, 12')
  localStorage.setItem('session-closed-at', '1798628400000')

  act(() => {
    window.dispatchEvent(new StorageEvent('storage'))
  })

  const address = screen.queryByRole('textbox', { name: /^dirección$/i })
  expect(address).not.toBeInTheDocument()
  expect(leave).toHaveBeenCalledWith('/sign-in')
})
