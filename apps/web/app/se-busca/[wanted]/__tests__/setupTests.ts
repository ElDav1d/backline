import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { handlers } from './handlers'

// The server of the web calls the API directly, at this address.
vi.stubEnv('API_URL', 'http://api.test')
vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'web.test')

// The cache of the server does not run outside Next.
vi.mock('next/cache', () => ({
  cacheLife: () => undefined,
  cacheTag: () => undefined,
}))

// An address that is no wanted ends the page, as Next does.
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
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
