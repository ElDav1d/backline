import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { handlers } from './handlers'

// The pages of the server that were asked to expire, as the cache of Next
// would be told.
const hoisted = vi.hoisted(() => ({ revalidateTag: vi.fn() }))

export const cache = hoisted

// The cache of the server does not run outside Next.
vi.mock('next/cache', () => ({
  cacheLife: () => undefined,
  cacheTag: () => undefined,
  revalidateTag: hoisted.revalidateTag,
}))

export const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
