import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { handlers } from './handlers'

// The server of the web calls the API directly, at this address.
vi.stubEnv('API_URL', 'http://api.test')

// The cache of the server does not run outside Next.
vi.mock('next/cache', () => ({
  cacheLife: () => undefined,
  cacheTag: () => undefined,
}))

// There is no request outside Next.
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }))

// An address that names no city, or that writes it in another way, ends the
// page, as Next does.
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
  permanentRedirect: (address: string) => {
    throw new Error(`NEXT_REDIRECT ${address}`)
  },
}))

export const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.useRealTimers()
})

afterAll(() => {
  server.close()
})
