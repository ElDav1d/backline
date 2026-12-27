import { expect, test } from '@playwright/test'
import { wakeTheApi } from './wake-api.js'

// Vercel answers a link followed inside the web apart from a page opened by
// its address: only what is deployed shows whether the next screen gets the
// data of its address. The demo script follows links too, without Vercel.

// No sheet has this link: the screen that asks who you are opens all the same.
const SOME_LINK = 'bm8tc2hlZXQtaGFzLXRoaXMtbGluay1lMmU'

test.beforeAll(async ({ request }) => {
  test.setTimeout(180_000)
  await wakeTheApi(request)
})

test('a gig sheet pressed in the list opens that gig sheet', async ({
  context,
  page,
}) => {
  // Arrange
  // The list needs a session, which no test has on what is deployed.
  await context.route('**/api/gig-sheets', (route) =>
    route.fulfill({
      json: {
        upcoming: [
          {
            link: SOME_LINK,
            gig_date: '2099-01-20',
            city: 'Alicante',
            venue: 'Sala de prueba',
            pieces: 3,
            resolved: 1,
            to_mark: null,
          },
        ],
        past: [],
      },
    }),
  )
  await page.goto('/')

  // Act
  await page.getByRole('link', { name: /alicante/i }).click()

  // Assert
  // Whoever has not said who they are on this device says it first.
  await expect(page).toHaveURL(`/hojas/${SOME_LINK}/quien`)
  await expect(
    page.getByRole('heading', { level: 1, name: '¿Quién eres?' }),
  ).toBeVisible()
})
