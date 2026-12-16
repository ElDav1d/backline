'use client'

import { SerwistProvider } from '@serwist/next/react'
import { useEffect, type ReactNode } from 'react'
import { carriesASecret } from './secret-addresses'

// Registers the service worker, so that what was opened can be read without a
// network. It does not reload the page when the network comes back: a form
// half filled in would be lost, and the data cache asks again on its own.
export function OfflineReading({ children }: { children: ReactNode }) {
  useEffect(saveThisPageIfTheWorkerMissedIt, [])
  return (
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV === 'development'}
      reloadOnOnline={false}
    >
      {children}
    </SerwistProvider>
  )
}

// The first visit arrives before the service worker is installed, so neither
// the page nor its files go through it, and nothing is saved. Without this, the
// page opened from the link of an email could not be read again without a
// network.
function saveThisPageIfTheWorkerMissedIt() {
  if (!('serviceWorker' in navigator) || navigator.serviceWorker.controller)
    return
  // Saved, the address would keep its secret for a day.
  const here = new URL(location.href)
  if (carriesASecret(here)) return
  const files = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => new URL(url).pathname.startsWith('/_next/static/'))
  void navigator.serviceWorker.ready.then((registration) => {
    registration.active?.postMessage({
      type: 'CACHE_URLS',
      payload: { urlsToCache: [location.href, ...files] },
    })
  })
}
