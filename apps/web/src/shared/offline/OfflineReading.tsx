'use client'

import { SerwistProvider } from '@serwist/next/react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, type ReactNode } from 'react'
import { carriesASecret } from './secret-addresses'
import { watchPagePayload, watchStaticFiles } from './watch-files'

// Registers the service worker, so that what was opened can be read without a
// network. It does not reload the page when the network comes back: a form
// half filled in would be lost, and the data cache asks again on its own.
export function OfflineReading({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV === 'development'}
      reloadOnOnline={false}
    >
      {/* Apart, so that reading the query does not leave the whole page to be
          rendered in the browser. */}
      <Suspense fallback={null}>
        <SaveWhatTheWorkerMissed pathname={pathname} />
      </Suspense>
      {children}
    </SerwistProvider>
  )
}

function SaveWhatTheWorkerMissed({ pathname }: { pathname: string }) {
  const query = useSearchParams().toString()
  const missed = useRef(false)
  useEffect(() => {
    missed.current = workerMissedThisVisit()
    return saveTheFilesIfTheWorkerMissedThem(missed.current)
  }, [])
  useEffect(
    () => savePageIfTheWorkerMissedIt(missed.current),
    // The page changes without a reload: whoever accepts a deal from an email
    // goes from the address with its secret to the deal's own, which differs
    // only in its query.
    [pathname, query],
  )
  return null
}

// The first visit arrives before the service worker is installed, so neither
// the page nor its files go through it, and nothing is saved. Without this, the
// page opened from the link of an email could not be read again without a
// network.
function workerMissedThisVisit() {
  return 'serviceWorker' in navigator && !navigator.serviceWorker.controller
}

function saveEntries(entries: (string | [string, RequestInit])[]) {
  void navigator.serviceWorker.ready.then((registration) => {
    registration.active?.postMessage({
      type: 'CACHE_URLS',
      payload: { urlsToCache: entries },
    })
  })
}

// The files carry no secret: they are saved whatever the address of the page.
// They arrive after the page mounted, a font for one: a list taken now would
// miss them, and the page read again without signal would lack them.
function saveTheFilesIfTheWorkerMissedThem(missed: boolean) {
  if (!missed) return undefined
  return watchStaticFiles(saveEntries)
}

// The page itself is saved at the address it has now, unless that address
// carries a secret: saved, it would keep it for a day.
function savePageIfTheWorkerMissedIt(missed: boolean) {
  if (!missed) return undefined
  const here = new URL(location.href)
  if (carriesASecret(here)) return undefined
  saveEntries([location.href])
  // The rest of the page is saved as Next.js asked for it, so that the copy
  // answers the same request without signal.
  return watchPagePayload(here, (urls) => {
    saveEntries(urls.map((url) => [url, { headers: WHOLE_PAGE_HEADERS }]))
  })
}

// How Next.js asks, once a page is open, for the rest of it. Its answer varies
// with these headers, and the copy saved only answers a request that carries
// the same ones.
const WHOLE_PAGE_HEADERS = {
  rsc: '1',
  'next-router-prefetch': '1',
  'next-router-segment-prefetch': '/_full',
}
