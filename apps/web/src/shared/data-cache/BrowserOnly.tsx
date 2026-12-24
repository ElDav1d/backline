'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'

// A screen with a session shows what the device saved, which the server does
// not know. Painted on the server, React would find different data while
// hydrating it. So it is painted only in the browser.
export function BrowserOnly({ children }: { children: ReactNode }) {
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  )
  // Until the screen is painted there is no bar: the tab says the brand.
  if (!inBrowser) return <TabTitle />
  return children
}

function noSubscription() {
  return () => undefined
}
