/// <reference lib="webworker" />
// The service worker: without a network, the browser asks it for what it saved
// of the pages already opened. Serwist bundles it after `next build`, as
// serwist.config.ts says. The data a screen read is not saved here: it lives
// in the data cache, saved on the device, and only there.
import { defaultCache } from '@serwist/next/worker'
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist'
import { NetworkOnly, Serwist } from 'serwist'
import { API_BASE } from '@/shared/api/api-base'
import { carriesASecret } from './secret-addresses'

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // What to save ahead, which Serwist writes in when it bundles: nothing,
    // as serwist.config.ts says.
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined
  }
}

declare const self: ServiceWorkerGlobalScope

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // An address with a secret is never saved: not the link of an email, nor
    // anything with a code in it.
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && carriesASecret(url),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && url.pathname.startsWith(`${API_BASE}/`),
      handler: new NetworkOnly(),
    },
    ...defaultCache,
  ],
})

serwist.addEventListeners()
