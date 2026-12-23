'use client'

import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
  type Query,
} from '@tanstack/react-query'
import type { Persister } from '@tanstack/react-query-persist-client'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { useState, type ReactNode } from 'react'
import { retryRead } from '../identify/not-signed-in'
import { DATA_CACHE_KEY, DATA_VERSION } from './data-cache-key'
import { SAVED_FOR_SECONDS } from './saved-for'

// How long what a screen read stays saved on the device.
const SAVED_FOR = SAVED_FOR_SECONDS * 1000

// The list of the gigs of whoever organizes is never saved: the screen is not
// read without signal, and what is saved does not say whose it is.
const NEVER_SAVED = 'gig-sheets'

// What is saved: what has data, read not longer ago than SAVED_FOR. Also when
// reading it again failed: the data are still the last ones, and without them
// the next screen opened without signal would have nothing to show.
function isStillSaved(query: Query): boolean {
  return (
    query.queryKey[0] !== NEVER_SAVED &&
    query.state.data !== undefined &&
    query.state.dataUpdatedAt > Date.now() - SAVED_FOR
  )
}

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
  // Once, before any screen reads.
  useState(startWithTheSignalTheBrowserSees)
  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        persister,
        maxAge: SAVED_FOR,
        buster: DATA_VERSION,
        dehydrateOptions: { shouldDehydrateQuery: isStillSaved },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  )
}

// The data cache of the screens with a session, saved on the device.
export function SessionDataCache({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      // A query stays in memory as long as the page is open, or it would be
      // dropped before it is saved: SAVED_FOR is longer than a timer can wait.
      new QueryClient({
        defaultOptions: {
          queries: {
            ...READ_EVEN_WITHOUT_SIGNAL,
            gcTime: Infinity,
            retry: retryRead,
          },
          mutations: READ_EVEN_WITHOUT_SIGNAL,
        },
      }),
  )
  // On the server there is no device: the persister then does nothing.
  const [persister] = useState(() =>
    createAsyncStoragePersister({
      storage: deviceStorage(),
      key: DATA_CACHE_KEY,
    }),
  )
  return (
    <DataCacheProvider client={client} persister={persister}>
      {children}
    </DataCacheProvider>
  )
}

// The first attempt is always made, and only a failed one waits for the
// signal: a browser may say there is no signal when there is.
export const READ_EVEN_WITHOUT_SIGNAL = { networkMode: 'offlineFirst' } as const

// The data cache takes the signal for granted until the browser says it went.
// A page opened without signal never hears it go, and would try to read, and
// fail, for seconds before saying there is no signal. So it starts with what
// the browser sees: if the browser is wrong, the first attempt still reads.
function startWithTheSignalTheBrowserSees() {
  if (typeof window === 'undefined') return
  onlineManager.setOnline(window.navigator.onLine)
}

function deviceStorage() {
  if (typeof window === 'undefined') return undefined
  return window.localStorage
}

// For the screens that change data but have nothing to read back, like
// identifying: nothing of theirs is saved on the device.
export function UnsavedDataCache({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
