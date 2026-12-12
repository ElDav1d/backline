import { expect, test } from '@playwright/test'

// On the free plan the API sleeps after a while without traffic and takes
// about a minute to wake up. Every test waits for it, through the web, first.
test.beforeAll(async ({ request }) => {
  test.setTimeout(180_000)
  await expect(async () => {
    const response = await request.get('/api/health')
    expect(response.ok()).toBe(true)
  }).toPass({ timeout: 170_000 })
})

test('the public example page shows that the API answers', async ({ page }) => {
  await page.goto('/ejemplo')

  await expect(
    page.getByRole('heading', { name: /estado de la api/i }),
  ).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
})

test('the example screen with a session shows that the API answers', async ({
  page,
}) => {
  await page.goto('/ejemplo/con-sesion')

  await expect(page.getByRole('status')).toHaveText(/la api responde/i)
})
