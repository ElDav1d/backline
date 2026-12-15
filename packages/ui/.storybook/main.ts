import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'
import { mergeConfig } from 'vite'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // The components UI, and the views of the web: a view is told its states by
  // its stories too.
  stories: [
    '../src/**/*.stories.tsx',
    '../../../apps/web/src/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      // The `@/` of the web, which its views import the texts through.
      resolve: {
        alias: {
          '@': fileURLToPath(new URL('../../../apps/web/src', import.meta.url)),
        },
      },
    }),
}

export default config
