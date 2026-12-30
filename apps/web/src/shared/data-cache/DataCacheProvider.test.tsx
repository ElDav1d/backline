import {
  type QueryClient,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { SessionDataCache } from './DataCacheProvider'

// Longer than what is read waits before it is written on the device.
const WRITTEN = { timeout: 3000 }

let client: QueryClient

function Screen() {
  client = useQueryClient()
  const read = useQuery({
    queryKey: ['deal', 1],
    queryFn: () => Promise.resolve('the deal of Ana'),
    staleTime: Infinity,
  })
  return <p role="status">{read.data}</p>
}

const saved = () => localStorage.getItem('REACT_QUERY_OFFLINE_CACHE') ?? ''

beforeEach(() => {
  localStorage.clear()
})

afterEach(cleanup)

// The tab does not know yet, or was asleep: it goes on writing what it reads.
it.each(['session-closed-at', 'identified-at'])(
  'does not write again what was read before the session changed: %s',
  async (mark) => {
    render(
      <SessionDataCache>
        <Screen />
      </SessionDataCache>,
    )
    await screen.findByText('the deal of Ana')
    await waitFor(() => {
      expect(saved()).toContain('the deal of Ana')
    }, WRITTEN)
    localStorage.removeItem('REACT_QUERY_OFFLINE_CACHE')
    localStorage.setItem(mark, String(Date.now()))

    await waitFor(() => {
      client.setQueryData(['deal', 2], 'the deal of Juan')
      expect(saved()).toContain('the deal of Juan')
    }, WRITTEN)

    expect(saved()).not.toContain('the deal of Ana')
  },
)
