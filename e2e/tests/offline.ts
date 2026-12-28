import { expect, type BrowserContext, type Page } from '@playwright/test'

// The service worker saves in the background, after the page has shown. The
// test waits until the page and the files it loaded are saved.
export async function untilSaved(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const files = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => new URL(url).pathname.startsWith('/_next/static/'))
        const saved = await Promise.all(
          [location.href, ...files].map((url) => caches.match(url)),
        )
        return saved.every(Boolean)
      }),
    )
    .toBe(true)
}

// What Next.js asked for of the rest of the page is saved in the background
// too. The test waits until it is. A page can also arrive whole, from Vercel's
// cache, and then nothing is asked for. One that arrives without its rest says
// so: Next.js writes `__NEXT_CLIENT_RESUME` in it to ask for it.
export async function untilTheRestOfThePageIsSaved(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const rest = performance
          .getEntriesByType('resource')
          .map((entry) => new URL(entry.name))
          .filter(
            (url) =>
              url.pathname === location.pathname &&
              url.searchParams.has('_rsc'),
          )
        const saved = await Promise.all(
          rest.map((url) => caches.match(url.href, { ignoreVary: true })),
        )
        const stillToAsk = '__NEXT_CLIENT_RESUME' in window && rest.length === 0
        return !stillToAsk && saved.every(Boolean)
      }),
    )
    .toBe(true)
}

// The data cache saves what a screen read on the device up to a second after
// it arrives. The test waits until every query of the screen is saved.
export async function untilTheDataIsSaved(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = localStorage.getItem('REACT_QUERY_OFFLINE_CACHE')
        if (!saved) return false
        const { clientState } = JSON.parse(saved) as {
          clientState: { queries: { state: { status: string } }[] }
        }
        return (
          clientState.queries.length > 0 &&
          clientState.queries.every((query) => query.state.status === 'success')
        )
      }),
    )
    .toBe(true)
}

// Without signal the browser may also have lost what it kept on its own: only
// what the service worker saved counts.
export async function loseTheSignal(context: BrowserContext, page: Page) {
  const devtools = await context.newCDPSession(page)
  await devtools.send('Network.clearBrowserCache')
  await context.setOffline(true)
}
