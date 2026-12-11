// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { assertTargetSize } from './target-size.ts'

// jsdom has no layout: the size of the button is given by hand.
function buttonOf(width: number, height: number): Element {
  const root = document.createElement('div')
  const button = root.appendChild(document.createElement('button'))
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, width, height),
  )
  return root
}

it('accepts a target of 44 by 44 px', () => {
  const root = buttonOf(44, 44)

  expect(() => {
    assertTargetSize(root)
  }).not.toThrow()
})

it('rejects a target under 44 px on one side', () => {
  const root = buttonOf(120, 43)

  expect(() => {
    assertTargetSize(root)
  }).toThrow(/120 × 43 px/)
})

it('ignores an element that is not rendered', () => {
  const root = buttonOf(0, 0)

  expect(() => {
    assertTargetSize(root)
  }).not.toThrow()
})
