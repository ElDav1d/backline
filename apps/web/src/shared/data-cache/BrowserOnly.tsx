'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

// A screen with a session shows what the device saved, which the server does
// not know. Painted on the server, React would find different data while
// hydrating it. So it is painted only in the browser.
export function BrowserOnly({ children }: { children: ReactNode }) {
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  )
  const shown = () => {
    if (!inBrowser) return null
    return children
  }
  return shown()
}

function noSubscription() {
  return () => undefined
}
