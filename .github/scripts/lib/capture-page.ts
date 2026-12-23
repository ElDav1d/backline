// How the browser that paints a story is set up, and how one story is painted.
// The language is Spanish, so that a date input reads dd/mm/yyyy and an hour
// reads in 24 hours, as the contract photo has them.

const LOCALE = 'es-ES'
const SYSTEM_LOCALE = 'es_ES.UTF-8'

// The little of Playwright that this uses.
export interface PageLike {
  setViewportSize(size: { width: number; height: number }): Promise<void>
  goto(url: string): Promise<unknown>
  waitForSelector(selector: string): Promise<unknown>
  waitForLoadState(state: 'networkidle' | 'load'): Promise<void>
  evaluate(code: string): Promise<unknown>
  screenshot(options: { fullPage: boolean }): Promise<Buffer>
}
export interface BrowserLike {
  newPage(options: { locale: string }): Promise<PageLike>
  close(): Promise<void>
}
export interface ChromiumLike {
  launch(options: { env: NodeJS.ProcessEnv }): Promise<BrowserLike>
}

// The options of each page: the locale its scripts see.
export function pageOptions(): { locale: string } {
  return { locale: LOCALE }
}

// The environment of the browser. Chromium takes the format of a date input
// from the system's locale (LANG), not from the page: a page in Spanish still
// shows 12/19/2026 and 09:30 PM when the system is in English. The rest of the
// environment stays as it is.
export function browserEnv(base: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return { ...base, LANG: SYSTEM_LOCALE, LC_ALL: SYSTEM_LOCALE }
}

// Starts the browser with the Spanish system locale, and opens a page in
// Spanish on it.
export async function openBrowser(
  chromium: ChromiumLike,
): Promise<{ page: PageLike; close(): Promise<void> }> {
  const browser = await chromium.launch({ env: browserEnv(process.env) })
  const page = await browser.newPage(pageOptions())
  return { page, close: () => browser.close() }
}

// The viewport of a capture. Its width is the photo's. Its height is 1 px on
// purpose: the story's root takes its height from the window (see
// packages/ui/.storybook/preview.css), so a short window lets the capture
// stretch to the content of the story, and not to a minimum of 800 px. The
// full-page screenshot takes the rest.
export function viewportOf(width: number): { width: number; height: number } {
  return { width, height: 1 }
}

// Paints one story, at the width of its photo (a PNG, whose header says it),
// and returns the screenshot.
export async function paintStory(
  page: PageLike,
  url: string,
  photo: Buffer,
): Promise<Buffer> {
  const width = photo.readUInt32BE(16)
  await page.setViewportSize(viewportOf(width))
  await page.goto(url)
  await page.waitForSelector('.sb-show-main')
  await page.waitForLoadState('networkidle')
  await page.evaluate('document.fonts.ready')
  return page.screenshot({ fullPage: true })
}
