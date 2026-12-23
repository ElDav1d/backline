import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { startLieFi } from './lie-fi.js'
import { wakeTheApi } from './wake-api.js'

// What was opened is read again without signal: the page, its files and the
// data the screen read. Each test starts with a browser that never visited the
// web, as someone who opens the link of an email.

test.beforeAll(async ({ request }) => {
  test.setTimeout(180_000)
  await wakeTheApi(request)
})

test('a screen already opened is read again without signal', async ({
  context,
  page,
}) => {
  // Arrange
  await page.goto('/ejemplo/con-sesion')
  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
  await untilSaved(page)
  await untilTheDataIsSaved(page)
  await loseTheSignal(context, page)

  // Act
  await page.reload()

  // Assert
  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
})

test('goes from a screen already opened to another one without signal', async ({
  context,
  page,
}) => {
  // Arrange
  await page.goto('/ejemplo/con-sesion')
  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
  await untilSaved(page)
  await untilTheDataIsSaved(page)
  await page.getByRole('link', { name: /ver la página pública/i }).click()
  await expect(page).toHaveURL(/\/ejemplo$/)
  await untilSaved(page)
  await loseTheSignal(context, page)

  // Act
  await page.getByRole('link', { name: /ver la pantalla con sesión/i }).click()

  // Assert
  await expect(page).toHaveURL(/\/ejemplo\/con-sesion$/)
  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
})

test('shows a gig sheet already opened when the network connects and does not answer', async ({
  browser,
  baseURL,
}) => {
  // Arrange
  const lieFi = await startLieFi()
  const context = await browser.newContext({
    baseURL,
    proxy: { server: lieFi.server, bypass: '<-loopback>' },
  })
  await asSomeoneWhoSaidWhoTheyAre(context)
  const page = await context.newPage()
  await page.goto(`/hojas/${SOME_LINK}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await untilSaved(page)
  await untilTheRestOfThePageIsSaved(page)
  const devtools = await context.newCDPSession(page)
  await devtools.send('Network.clearBrowserCache')
  lieFi.hang()
  await expect(neverOpened(context)).resolves.toBe('does not arrive')

  // Act
  await page.reload({ waitUntil: 'commit' })

  // Assert
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
    timeout: 10_000,
  })
  await context.close()
  await lieFi.close()
})

test('a gig sheet opened once is painted again without signal', async ({
  context,
  page,
}) => {
  // Arrange
  await asSomeoneWhoSaidWhoTheyAre(context)
  await page.goto(`/hojas/${SOME_LINK}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await untilSaved(page)
  await untilTheRestOfThePageIsSaved(page)
  await loseTheSignal(context, page)

  // Act
  await page.reload()

  // Assert
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
    timeout: 15_000,
  })
})

test('a deal opened once is painted again without signal', async ({
  context,
  page,
}) => {
  // Arrange
  await page.goto('/tratos/1?identificado')
  // By its text: Next.js keeps an alert of its own, for screen readers. And
  // with time: a refused read is tried again before it says so.
  const notLoaded = page
    .getByRole('alert')
    .filter({ hasText: /no se ha podido cargar/i })
  await expect(notLoaded).toBeVisible({ timeout: 15_000 })
  await untilSaved(page)
  await untilTheRestOfThePageIsSaved(page)
  await loseTheSignal(context, page)

  // Act
  await page.reload()

  // Assert
  await expect(notLoaded).toBeVisible({ timeout: 15_000 })
})

// The control of the network that does not answer: a page never opened does
// not arrive. If the network answered, it would.
async function neverOpened(context: BrowserContext) {
  const page = await context.newPage()
  const arrived = await page.goto('/sign-in', { timeout: 10_000 }).then(
    () => 'arrives',
    () => 'does not arrive',
  )
  await page.close()
  return arrived
}

// The service worker saves in the background, after the page has shown. The
// test waits until the page and the files it loaded are saved.
async function untilSaved(page: Page) {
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

// The address of a gig sheet carries its link, and Next.js asks for the rest
// of the page apart, at the same address with `_rsc`: without it the page is
// not painted. No sheet has this link, and the deal is read without a session:
// the screens paint all the same, and say they could not load it.
const SOME_LINK = 'bm8tc2hlZXQtaGFzLXRoaXMtbGluay1lMmU'

// Whoever opens a gig sheet says first who they are, on this device.
async function asSomeoneWhoSaidWhoTheyAre(context: BrowserContext) {
  await context.addInitScript((link) => {
    localStorage.setItem(
      `declared-identity:${link}`,
      JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
    )
  }, SOME_LINK)
}

// What Next.js asked for of the rest of the page is saved in the background
// too. The test waits until it is.
async function untilTheRestOfThePageIsSaved(page: Page) {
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
        return rest.length > 0 && saved.every(Boolean)
      }),
    )
    .toBe(true)
}

// The data cache saves what a screen read on the device up to a second after
// it arrives. The test waits until every query of the screen is saved.
async function untilTheDataIsSaved(page: Page) {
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
async function loseTheSignal(context: BrowserContext, page: Page) {
  const devtools = await context.newCDPSession(page)
  await devtools.send('Network.clearBrowserCache')
  await context.setOffline(true)
}
