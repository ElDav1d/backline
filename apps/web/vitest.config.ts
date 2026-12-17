import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Before anything starts: dates have to read the same on every machine, and
// in the time zone of whoever uses the product.
process.env.TZ = 'Europe/Madrid'

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/testing/setup.ts', './src/testing/ui-renders.ts'],
    // The code of the UI package, measured from the tests of the web: what
    // they do not run, no screen uses. `check-ui-package.ts` reads it. The
    // package's tooling is not part of it.
    coverage: {
      provider: 'v8',
      allowExternal: true,
      include: ['../../packages/ui/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/__tests__/**',
        '**/*.stories.tsx',
        '../../packages/ui/src/{states,storybook,tokens}/**',
      ],
      reporter: ['json'],
    },
  },
})
