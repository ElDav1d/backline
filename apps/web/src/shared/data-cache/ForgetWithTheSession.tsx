'use client'

import type { QueryClient } from '@tanstack/react-query'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { CODE_STEP_KEY } from './data-cache-key'
import { onSessionChange, sessionChanges } from './session-changes'

// What the tab holds in memory goes with the session it was read in. When the
// session closes, in this tab or in another, nothing stays painted and the
// whole page is left for the one to identify oneself: loading another page is
// what empties the memory, also of the screens Next.js keeps hidden. When
// somebody identifies themselves, what was read before is read again.
//
// It goes around the provider of the data cache, which saves on the device: once
// the session closes, that one goes too.
export function ForgetWithTheSession({
  client,
  children,
}: {
  client: QueryClient
  children: ReactNode
}) {
  const [opened] = useState(sessionChanges)
  const identifiedAt = useRef(opened.identifiedAt)
  const [closed, setClosed] = useState(false)

  // Before painting: Next.js may bring back a screen it had hidden while the
  // session changed.
  useLayoutEffect(() => {
    function look() {
      const now = sessionChanges()
      if (now.closedAt !== opened.closedAt) {
        setClosed(true)
        sessionStorage.removeItem(CODE_STEP_KEY)
        // In its place, so that going back does not lead to it.
        window.location.replace('/sign-in')
        return
      }
      if (now.identifiedAt === identifiedAt.current) return
      identifiedAt.current = now.identifiedAt
      void client.resetQueries()
    }
    look()
    return onSessionChange(look)
  }, [client, opened])

  if (closed) return null
  return children
}
