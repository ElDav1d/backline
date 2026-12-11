'use client'

import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { QueryClient } from '@tanstack/react-query'
import type { Persister } from '@tanstack/react-query-persist-client'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { useState, type ReactNode } from 'react'

// How long what a screen read stays saved on the device. A query has to stay
// in memory as long, or it is dropped before it is saved.
const SAVED_FOR = 24 * 60 * 60 * 1000

interface DataCacheProviderProps {
  client: QueryClient
  persister: Persister
  children: ReactNode
}

export function DataCacheProvider({
  client,
  persister,
  children,
}: DataCacheProviderProps) {
  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{ persister, maxAge: SAVED_FOR }}
    >
      {children}
    </PersistQueryClientProvider>
  )
}

// The data cache of the screens with a session, saved on the device.
export function SessionDataCache({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({ defaultOptions: { queries: { gcTime: SAVED_FOR } } }),
  )
  // On the server there is no device: the persister then does nothing.
  const [persister] = useState(() =>
    createAsyncStoragePersister({
      storage: typeof window === 'undefined' ? undefined : window.localStorage,
    }),
  )
  return (
    <DataCacheProvider client={client} persister={persister}>
      {children}
    </DataCacheProvider>
  )
}
