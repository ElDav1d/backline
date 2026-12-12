import type { Preview } from '@storybook/react-vite'
import { assertTargetSize } from '../src/storybook/target-size.ts'
import '../src/tokens/tokens.css'
import './preview.css'

const preview: Preview = {
  parameters: {
    a11y: {
      // A violation fails the test of its story, and with it the CI.
      test: 'error',
      // The components must reach 7:1, and axe only asks for AA unless this
      // rule is on.
      config: { rules: [{ id: 'color-contrast-enhanced', enabled: true }] },
    },
  },
  globalTypes: {
    theme: {
      toolbar: {
        title: 'Tema',
        dynamicTitle: true,
        // eslint-disable-next-line backline/vocabulary -- Storybook names the options of a toolbar `items`
        items: [
          { value: 'light', title: 'De día' },
          { value: 'dark', title: 'De noche' },
        ],
      },
    },
  },
  // Each theme has its own test project, which names it here.
  initialGlobals: {
    theme: (import.meta.env.STORYBOOK_THEME as string | undefined) ?? 'light',
  },
  decorators: [
    (Story, { globals }) => {
      document.documentElement.dataset.theme = String(globals.theme)
      return <Story />
    },
  ],
  afterEach: ({ canvasElement }) => {
    assertTargetSize(canvasElement)
  },
}

export default preview
