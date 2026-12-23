import { render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { OfflineReading } from './OfflineReading'

// Both hooks read the address of the test, as they read the browser's: the
// pathname never carries the query.
vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}))
vi.mock('@serwist/next/react', () => ({
  SerwistProvider: ({ children }: { children: React.ReactNode }) => children,
}))

const posted: string[][] = []
let observed: (names: string[]) => void = () => {}

beforeEach(() => {
  posted.length = 0
  vi.stubGlobal(
    'PerformanceObserver',
    class {
      constructor(callback: (list: { getEntries: () => unknown[] }) => void) {
        observed = (names) => {
          callback({ getEntries: () => names.map((name) => ({ name })) })
        }
      }
      observe() {}
      disconnect() {}
    },
  )
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      controller: null,
      ready: Promise.resolve({
        active: {
          postMessage: (message: {
            payload: { urlsToCache: (string | [string])[] }
          }) =>
            posted.push(
              message.payload.urlsToCache.map((entry) =>
                typeof entry === 'string' ? entry : entry[0],
              ),
            ),
        },
      }),
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

const saved = async () => {
  await Promise.resolve()
  await Promise.resolve()
  return posted.flat()
}

it('saves the files, and not the address, of a visit that carries a secret', async () => {
  window.history.replaceState(null, '', '/tratos/1?token=secret')
  render(<OfflineReading>x</OfflineReading>)

  observed([
    'http://localhost:3000/_next/static/chunks/a.js',
    'http://localhost:3000/tratos/1?token=secret&_rsc=x',
  ])

  expect(await saved()).toEqual([
    'http://localhost:3000/_next/static/chunks/a.js',
  ])
})

it('saves the page of the deal once the visit goes from the secret address to it', async () => {
  window.history.replaceState(null, '', '/tratos/1?token=secret')
  const { rerender } = render(<OfflineReading>x</OfflineReading>)

  window.history.replaceState(null, '', '/tratos/1')
  rerender(<OfflineReading>y</OfflineReading>)
  observed([
    'http://localhost:3000/tratos/1?token=secret&_rsc=x',
    'http://localhost:3000/tratos/1?_rsc=y',
  ])

  expect(await saved()).toEqual([
    'http://localhost:3000/tratos/1',
    'http://localhost:3000/tratos/1?_rsc=y',
  ])
})
