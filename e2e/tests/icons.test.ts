import { expect, test } from '@playwright/test'

// Nobody presses an icon: without this, a file that stops being served would
// only be found by looking at the tab, or at the phone the web is installed on.

test('the page gives the icons of the tab and of the iPhone, and they are served', async ({
  page,
  request,
}) => {
  await page.goto('/privacidad')

  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

  expect(icons).toEqual([
    '/tab-icon-32.png',
    '/tab-icon.svg',
    '/app-icon-180.png',
  ])
  for (const icon of icons) {
    const response = await request.get(icon ?? '')
    expect(response.headers()['content-type'], icon ?? '').toMatch(/^image\//)
    expect(response.ok(), icon ?? '').toBe(true)
  }
})

test('the manifest gives the icons of the installed web, and they are served', async ({
  request,
}) => {
  const manifest = (await (
    await request.get('/manifest.webmanifest')
  ).json()) as { icons: { src: string; purpose: string }[] }

  expect(manifest.icons.map(({ src, purpose }) => `${src} ${purpose}`)).toEqual(
    [
      '/app-icon-192.png any',
      '/app-icon-192.png maskable',
      '/app-icon-512.png any',
      '/app-icon-512.png maskable',
    ],
  )
  for (const { src } of manifest.icons) {
    const response = await request.get(src)
    expect(response.headers()['content-type'], src).toMatch(/^image\//)
    expect(response.ok(), src).toBe(true)
  }
})
