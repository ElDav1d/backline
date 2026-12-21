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

// An address that is no wanted ends the page, and a wanted that no longer
// admits replies sends the person to its page, as Next does.
const hoisted = vi.hoisted(() => ({
  redirect: vi.fn((address: string) => {
    throw new Error(`NEXT_REDIRECT ${address}`)
  }),
  push: vi.fn(),
}))

export const navigation = hoisted

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
  redirect: navigation.redirect,
  useRouter: () => ({ push: navigation.push }),
}))

export const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  navigation.redirect.mockClear()
  navigation.push.mockClear()
  vi.useRealTimers()
})

afterAll(() => {
  server.close()
})
