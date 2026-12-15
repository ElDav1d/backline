import { expect, test } from '@playwright/test'
import { wakeTheApi } from './wake-api.js'

test.beforeAll(async ({ request }) => {
  test.setTimeout(180_000)
  await wakeTheApi(request)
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
