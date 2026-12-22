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

// A route is asked for outside a request of Next.
vi.mock('next/server', () => ({
  connection: () => Promise.resolve(),
}))

export const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  server.resetHandlers()
  vi.useRealTimers()
})

afterAll(() => {
  server.close()
})
