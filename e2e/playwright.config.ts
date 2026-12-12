// The end-to-end tests run against the deployed system, after each deploy.
// WEB_URL is the web's production domain.
import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.WEB_URL
if (!baseURL) throw new Error('WEB_URL is not set: there is nothing to test')

export default defineConfig({
  testDir: 'tests',
  forbidOnly: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
})
