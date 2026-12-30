import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { handlers } from './handlers'

// What was asked to expire and the tags of what was saved, as the cache of Next
// would be told.
const hoisted = vi.hoisted(() => ({
  revalidateTag: vi.fn<(tag: string, profile: object) => void>(),
  cacheTag: vi.fn<(tag: string) => void>(),
  // What the route leaves for when its answer has ended.
  afterTheAnswer: [] as (() => unknown)[],
}))

export const cache = hoisted

// The cache of the server does not run outside Next.
vi.mock('next/cache', () => ({
  cacheLife: () => undefined,
  cacheTag: hoisted.cacheTag,
  revalidateTag: hoisted.revalidateTag,
}))

// There is no answer to end outside Next: the test says when it has.
vi.mock('next/server', () => ({
  after: (task: () => unknown) => {
    hoisted.afterTheAnswer.push(task)
  },
}))

// The server of the web calls the API directly, at this address.
vi.stubEnv('API_URL', 'http://api.test')

export const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

beforeEach(() => {
  vi.clearAllMocks()
  cache.afterTheAnswer = []
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
