import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

// WCAG 2.2 AA, which docs/discovery/04-direccion-visual.md asks of everything,
// and the 7:1 contrast it asks of text and data, which axe leaves off until
// its rule is enabled.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const THEMES = ['light', 'dark'] as const

// Looks for accessibility errors on the page a phone is on, in both themes.
// The theme is the one the device asks for, as a person would have it.
export async function isAccessible(page: Page, step: string) {
  for (const theme of THEMES) {
    await page.emulateMedia({ colorScheme: theme })
    const { violations } = await new AxeBuilder({ page })
      .withTags(TAGS)
      .options({ rules: { 'color-contrast-enhanced': { enabled: true } } })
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
