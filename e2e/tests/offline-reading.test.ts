import { randomBytes } from 'node:crypto'
import { expect, test, type BrowserContext } from '@playwright/test'
import { startLieFi } from './lie-fi.js'
import {
  loseTheSignal,
  untilSaved,
  untilTheDataIsSaved,
  untilTheRestOfThePageIsSaved,
} from './offline.js'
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
  await asSomeoneWhoSaidWhoTheyAre(context, SOME_LINK)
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
  const link = neverOpenedLink()
  await asSomeoneWhoSaidWhoTheyAre(context, link)
  await page.goto(`/hojas/${link}`)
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

// The address of a gig sheet carries its link, and Next.js asks for the rest
// of the page apart, at the same address with `_rsc`: without it the page is
// not painted. No sheet has this link, and the deal is read without a session:
// the screens paint all the same, and say they could not load it.
const SOME_LINK = 'bm8tc2hlZXQtaGFzLXRoaXMtbGluay1lMmU'

// An address already opened can arrive whole from Vercel's cache, with nothing
// to ask apart. One never opened arrives without its rest.
function neverOpenedLink() {
  return randomBytes(26).toString('base64url')
}

// Whoever opens a gig sheet says first who they are, on this device.
async function asSomeoneWhoSaidWhoTheyAre(
  context: BrowserContext,
  link: string,
) {
  await context.addInitScript((link) => {
    localStorage.setItem(
      `declared-identity:${link}`,
      JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
    )
  }, link)
}
