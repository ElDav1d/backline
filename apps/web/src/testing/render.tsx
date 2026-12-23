import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { QueryClient } from '@tanstack/react-query'
import { render as renderInDom } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import {
  DataCacheProvider,
  READ_EVEN_WITHOUT_SIGNAL,
} from '@/shared/data-cache/DataCacheProvider'

export * from '@testing-library/react'

// Mounts a screen inside what surrounds it in production, with a data cache
// of its own: a test never sees the data of another one.
export function render(ui: ReactElement) {
  // Without retries: a test of a failing API would run out of time.
  const client = new QueryClient({
    defaultOptions: {
      queries: { ...READ_EVEN_WITHOUT_SIGNAL, retry: false },
      mutations: READ_EVEN_WITHOUT_SIGNAL,
    },
  })
  // Saved at once: with the default wait, what a screen reads would reach
  // the device a second later than the test looks for it.
  const persister = createAsyncStoragePersister({
    storage: localStorage,
    throttleTime: 0,
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DataCacheProvider client={client} persister={persister}>
      {children}
    </DataCacheProvider>
  )
  return renderInDom(ui, { wrapper })
}
