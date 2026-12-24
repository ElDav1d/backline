// The script of the demo runs before merging, against a system of its own: it
// starts PostgreSQL, the API with a new database and the built web, and stops
// the API and the web when it finishes. The tests of what is deployed have
// their own configuration, playwright.config.ts, and do not see this one.
import { defineConfig, devices } from '@playwright/test'
import { API_LOG } from './demo/api-log.js'

const API_URL = 'http://127.0.0.1:8000'
const WEB_URL = 'http://localhost:3000'

const START_THE_API = [
  'set -e',
  'docker compose up -d --wait',
  `DATABASE_URL=$(uv run python -c "from tools.database import database_name, recreate_database; print(recreate_database(database_name('demo')))")`,
  'export DATABASE_URL',
  'uv run alembic upgrade head',
  `mkdir -p "$(dirname "$API_LOG")"`,
  'uv run uvicorn app.main:app --port 8000 2>&1 | tee "$API_LOG"',
].join('\n')

export default defineConfig({
  testDir: 'demo',
  forbidOnly: true,
  // The whole script is one test.
  timeout: 120_000,
  reporter: process.env.CI ? 'github' : 'list',
  // An action that finds nothing to act on says so before the test runs out.
  use: { baseURL: WEB_URL, actionTimeout: 15_000 },
  projects: [{ name: 'demo', use: devices['Desktop Chrome'] }],
  // One after the other: the web is built with the API already up.
  webServer: [
    {
      name: 'API',
      command: START_THE_API,
      cwd: '../apps/api',
      env: { MAIL_TO_LOG: 'true', WEB_URL, API_LOG },
      url: `${API_URL}/health`,
      timeout: 180_000,
      stdout: 'pipe',
    },
    {
      name: 'Web',
      command: 'pnpm build && pnpm start --port 3000',
      cwd: '../apps/web',
      env: { API_URL },
      url: WEB_URL,
      timeout: 300_000,
      stdout: 'pipe',
    },
  ],
})
