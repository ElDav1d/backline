import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const configDir = fileURLToPath(new URL('./.storybook', import.meta.url))

// The stories run in a real browser, once per theme: both have the same rank,
// and a contrast may fail in only one.
function stories(theme: 'light' | 'dark') {
  return {
    extends: true as const,
    plugins: [storybookTest({ configDir })],
    test: {
      name: `stories-${theme}`,
      env: { STORYBOOK_THEME: theme },
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' as const }],
      },
    },
  }
}

export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.test.{ts,tsx}'] },
      },
      stories('light'),
      stories('dark'),
    ],
  },
})
