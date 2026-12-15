import { serwist } from '@serwist/next/config'

// Serwist bundles the service worker after `next build` and leaves it in
// public/, from where the web serves it.
export default serwist({
  swSrc: 'src/shared/offline/service-worker.ts',
  swDest: 'public/sw.js',
  // Nothing is saved ahead: the files are saved as each page uses them. Saved
  // ahead, a new deploy would delete the files of the previous one, and a page
  // opened before it could no longer be read without a network.
  globPatterns: [],
  // The screens of the product have an address per gig, which is not rendered
  // ahead. What is read without a network is what was opened.
  precachePrerendered: false,
})
