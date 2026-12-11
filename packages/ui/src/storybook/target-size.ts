// Every interactive element of a story is at least 44 by 44 px. The axe rule
// `target-size` does not do it: it forgives a small target that stands apart.

const INTERACTIVE = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const MINIMUM = 44

export function assertTargetSize(root: Element): void {
  const small = [...root.querySelectorAll(INTERACTIVE)].flatMap((element) => {
    const { width, height } = element.getBoundingClientRect()
    // What is not rendered cannot be touched.
    if (width === 0 && height === 0) return []
    if (width >= MINIMUM && height >= MINIMUM) return []
    return [`${element.outerHTML}: ${String(width)} × ${String(height)} px`]
  })
  if (small.length > 0)
    throw new Error(`Zona de toque menor de 44 × 44 px:\n${small.join('\n')}`)
}
