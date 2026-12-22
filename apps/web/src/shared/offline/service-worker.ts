/// <reference lib="webworker" />
// The service worker: without a network, the browser asks it for what it saved
// of the pages already opened. Serwist bundles it after `next build`, as
// serwist.config.ts says. The data a screen read is not saved here: it lives
// in the data cache, saved on the device, and only there.
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist'
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  Serwist,
} from 'serwist'
import { API_BASE } from '@/shared/api/api-base'
import { SAVED_FOR_SECONDS } from '@/shared/data-cache/saved-for'
import { isDatedScreen } from './dated-screens'
import { carriesASecret } from './secret-addresses'

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // What to save ahead, which Serwist writes in when it bundles: nothing,
    // as serwist.config.ts says.
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined
  }
}

declare const self: ServiceWorkerGlobalScope

// How many of each the device keeps, at most. Past it, the one used longest
// ago goes. Each deploy names its files anew, and a page opened before needs
// the files of its deploy: these leave room for the pages opened over some
// twenty deploys. The measures are in docs/agents/offline.md, «Los topes de
// lo guardado».
const MOST_PAGES = 128
const MOST_SCRIPTS = 256
const MOST_STYLES = 64
const MOST_OTHER_FILES = 32
const MOST_OTHER_PAGES = 32

// How long a page that does not say from when it is stays saved: what Serwist
// kept before.
const OTHER_PAGES_SAVED_FOR_SECONDS = 24 * 60 * 60

// How long the network has to answer a screen that says from when its data
// are before the copy saved is shown. A network that connects and does not
// answer, as in a basement with one bar, would otherwise keep the page blank.
// A page never saved still waits for the network.
const PAGE_WAIT_SECONDS = 2

// What is saved is kept as long as the data the screens read, and the time
// counts from its last use: a page read again keeps its files.
function keptFor(maxEntries: number) {
  return new ExpirationPlugin({
    maxEntries,
    maxAgeSeconds: SAVED_FOR_SECONDS,
    maxAgeFrom: 'last-used',
    purgeOnQuotaError: true,
  })
}

const isStaticFile = (url: URL) => url.pathname.startsWith('/_next/static/')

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
    // The files of a deploy never change: their name changes with them. The
    // saved one is used without asking the network.
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && isStaticFile(url) && url.pathname.endsWith('.js'),
      handler: new CacheFirst({
        cacheName: 'scripts',
        plugins: [keptFor(MOST_SCRIPTS)],
      }),
    },
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && isStaticFile(url) && url.pathname.endsWith('.css'),
      handler: new CacheFirst({
        cacheName: 'styles',
        plugins: [keptFor(MOST_STYLES)],
      }),
    },
    // The fonts and the rest of the files of a deploy.
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && isStaticFile(url),
      handler: new CacheFirst({
        cacheName: 'files',
        plugins: [keptFor(MOST_OTHER_FILES)],
      }),
    },
    // The screens that say from when their data are, and what Next.js asks
    // for to go from one to another. The network first, and the copy saved
    // when it does not answer in time.
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && isDatedScreen(url),
      method: 'GET',
      handler: new NetworkFirst({
        cacheName: 'pages',
        networkTimeoutSeconds: PAGE_WAIT_SECONDS,
        plugins: [keptFor(MOST_PAGES)],
      }),
    },
    // Any other page waits for the network, and its copy is only for when
    // there is none, for a day: it does not say from when it is.
    {
      matcher: ({ sameOrigin }) => sameOrigin,
      method: 'GET',
      handler: new NetworkFirst({
        cacheName: 'other-pages',
        plugins: [
          new ExpirationPlugin({
            maxEntries: MOST_OTHER_PAGES,
            maxAgeSeconds: OTHER_PAGES_SAVED_FOR_SECONDS,
            purgeOnQuotaError: true,
          }),
        ],
      }),
    },
  ],
})

serwist.addEventListeners()
