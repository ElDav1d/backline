import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { handlers } from './handlers'

export const server = setupServer(...handlers)

const hoisted = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  pathname: '/tratos/1/horarios',
  params: { deal: '1' },
  searchParams: new URLSearchParams(),
}))

export const navigation = hoisted

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: navigation.push,
    replace: navigation.replace,
    back: navigation.back,
  }),
  usePathname: () => navigation.pathname,
  useParams: () => navigation.params,
  useSearchParams: () => navigation.searchParams,
}))

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

beforeEach(() => {
  // The clock is fixed: what the form accepts as the last day depends on
  // today. Only the date is faked, so that the waits go on.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-14T12:00:00Z'))
  localStorage.clear()
  sessionStorage.clear()
  vi.clearAllMocks()
  navigation.pathname = '/tratos/1/horarios'
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  server.resetHandlers()
  vi.restoreAllMocks()
})

afterAll(() => {
  server.close()
})
