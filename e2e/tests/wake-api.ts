import { expect, type APIRequestContext } from '@playwright/test'

// On the free plan the API sleeps after a while without traffic and takes
// about a minute to wake up. Every test file waits for it, through the web,
// before its first test.
export async function wakeTheApi(request: APIRequestContext) {
  await expect(async () => {
    const response = await request.get('/api/health')
    expect(response.ok()).toBe(true)
  }).toPass({ timeout: 170_000 })
}
