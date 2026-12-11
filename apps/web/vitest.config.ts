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
    setupFiles: ['./src/testing/setup.ts'],
  },
})
