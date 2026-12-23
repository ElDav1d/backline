'use client'

import { SerwistProvider } from '@serwist/next/react'
import { useEffect, type ReactNode } from 'react'
import { carriesASecret } from './secret-addresses'
import { watchPagePayload, watchStaticFiles } from './watch-files'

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
    return undefined
  // Saved, the address would keep its secret for a day.
  const here = new URL(location.href)
  if (carriesASecret(here)) return undefined
  const ready = navigator.serviceWorker.ready
  const save = (entries: (string | [string, RequestInit])[]) =>
    void ready.then((registration) => {
      registration.active?.postMessage({
        type: 'CACHE_URLS',
        payload: { urlsToCache: entries },
      })
    })
  save([location.href])
  // Files such as the font arrive after the page mounted: a list taken now
  // would miss them, and the page read again without signal would lack them.
  const stopFiles = watchStaticFiles(save)
  // The rest of the page is saved as Next.js asked for it, so that the copy
  // answers the same request without signal.
  const stopPayload = watchPagePayload(here, (urls) => {
    save(urls.map((url) => [url, { headers: WHOLE_PAGE_HEADERS }]))
  })
  return () => {
    stopFiles()
    stopPayload()
  }
}

// How Next.js asks, once a page is open, for the rest of it. Its answer varies
// with these headers, and the copy saved only answers a request that carries
// the same ones.
const WHOLE_PAGE_HEADERS = {
  rsc: '1',
  'next-router-prefetch': '1',
  'next-router-segment-prefetch': '/_full',
}
