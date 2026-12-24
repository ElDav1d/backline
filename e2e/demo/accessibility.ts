import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

// WCAG 2.2 AA (with its 24 px target size) and axe's best practices, such as
// the landmarks, which docs/discovery/04-direccion-visual.md asks of everything,
// and the 7:1 contrast it asks of text and data, which axe leaves off until
// its rule is enabled.
const TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
]
const THEMES = ['light', 'dark'] as const

// Looks for accessibility errors on the page a phone is on, in both themes.
// The theme is the one the device asks for, as a person would have it.
export async function isAccessible(page: Page, step: string) {
  for (const theme of THEMES) {
    await page.emulateMedia({ colorScheme: theme })
    const { violations } = await new AxeBuilder({ page })
      // One call: a second one to `options` would replace the tags.
      .options({
        runOnly: { type: 'tag', values: TAGS },
        rules: {
          'color-contrast-enhanced': { enabled: true },
          'target-size': { enabled: true },
        },
      })
      .analyze()
    expect(
      violations.map((violation) => ({
        rule: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target.join(' ')),
      })),
      `${step}, ${theme} theme, ${page.url()}`,
    ).toEqual([])
  }
}
