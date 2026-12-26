import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { tokensToCss } from './to-css.ts'

const tokens: unknown = JSON.parse(
  readFileSync(
    new URL('../../../../contract-photo/tokens.json', import.meta.url),
    'utf8',
  ),
)

it('turns the primitive layer into custom properties', () => {
  const css = tokensToCss(tokens)

  expect(css).toMatch(/:root\s*{[^}]*--primitive-color-white:\s*#f4f6f7;/)
  expect(css).toMatch(/:root\s*{[^}]*--primitive-color-road:\s*#16181d;/)
})

it('points the semantic layer at the primitive layer, light by default', () => {
  const css = tokensToCss(tokens)

  expect(css).toMatch(
    /:root\s*{[^}]*--color-surface:\s*var\(--primitive-color-white\);/,
  )
})

it('follows the device preference for the dark theme', () => {
  const css = tokensToCss(tokens)

  expect(css).toMatch(
    /@media \(prefers-color-scheme: dark\)\s*{\s*:root:not\(\[data-theme='light'\]\)\s*{[^}]*--color-surface:\s*var\(--primitive-color-road\);/,
  )
})

it('lets a manual choice override the device preference', () => {
  const css = tokensToCss(tokens)

  expect(css).toMatch(
    /:root\[data-theme='dark'\]\s*{[^}]*--color-surface:\s*var\(--primitive-color-road\);/,
  )
  expect(css).toMatch(
    /:root\[data-theme='light'\]\s*{[^}]*--color-surface:\s*var\(--primitive-color-white\);/,
  )
})

// The controls the browser paints, as the pictogram of the calendar, follow
// `color-scheme`, not the colours of the page.
it('tells the browser the theme its own controls are painted in', () => {
  const css = tokensToCss(tokens)

  expect(css).toMatch(/:root\s*{[^}]*color-scheme:\s*light;/)
  expect(css).toMatch(
    /:root:not\(\[data-theme='light'\]\)\s*{[^}]*color-scheme:\s*dark;/,
  )
  expect(css).toMatch(
    /:root\[data-theme='dark'\]\s*{[^}]*color-scheme:\s*dark;/,
  )
  expect(css).toMatch(
    /:root\[data-theme='light'\]\s*{[^}]*color-scheme:\s*light;/,
  )
})

it('rejects a reference to a token that does not exist', () => {
  const broken = {
    primitive: {},
    semantic: {
      light: {
        color: {
          surface: { $type: 'color', $value: '{primitive.color.nope}' },
        },
      },
      dark: {},
    },
  }

  expect(() => tokensToCss(broken)).toThrow(/primitive\.color\.nope/)
})

it('ships the generated file in step with the token file', () => {
  const committed = readFileSync(
    new URL('./tokens.css', import.meta.url),
    'utf8',
  )

  expect(committed).toBe(tokensToCss(tokens))
})
