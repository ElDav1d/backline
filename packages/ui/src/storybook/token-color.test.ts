// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { assertColors } from './token-color.ts'

afterEach(() => {
  vi.restoreAllMocks()
})

// The name of the token a style is told, empty when it is told none.
function tokenIn(color: string): string {
  const told = /var\(--([\w-]+)\)/.exec(color)
  if (told === null) return ''
  return told[1] ?? ''
}

// jsdom does not resolve `var()`: the computed colours are given by hand, and
// the probe of the token reads the one its style was told.
function withColors(colors: Record<string, string>, element: Element) {
  vi.spyOn(window, 'getComputedStyle').mockImplementation((target) => {
    if (target === element) return colors as unknown as CSSStyleDeclaration
    const probe = target as HTMLElement
    const token = tokenIn(probe.style.color)
    return { color: tokens[token] ?? '' } as CSSStyleDeclaration
  })
}

const tokens: Record<string, string> = {
  'color-ink': 'rgb(22, 24, 29)',
  'color-surface': 'rgb(244, 246, 247)',
}

it('accepts a colour that is the one of its token', () => {
  const element = document.body.appendChild(document.createElement('div'))
  withColors({ color: 'rgb(22, 24, 29)' }, element)

  expect(() => {
    assertColors(element, { color: 'color.ink' })
  }).not.toThrow()
})

it('rejects a colour that is not the one of its token, and says both values', () => {
  const element = document.body.appendChild(document.createElement('div'))
  withColors({ color: 'rgb(244, 246, 247)' }, element)

  expect(() => {
    assertColors(element, { color: 'color.ink' })
  }).toThrow('color es rgb(244, 246, 247), y color.ink es rgb(22, 24, 29)')
})

it('accepts no background where the sheet says none, and rejects one', () => {
  const element = document.body.appendChild(document.createElement('div'))
  withColors({ backgroundColor: 'rgba(0, 0, 0, 0)' }, element)
  const without = () => {
    assertColors(element, { backgroundColor: null })
  }
  expect(without).not.toThrow()

  withColors({ backgroundColor: 'rgb(22, 24, 29)' }, element)
  expect(without).toThrow('y la ficha dice que no hay')
})
