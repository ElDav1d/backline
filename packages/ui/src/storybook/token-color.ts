// A story checks each colour the sheet of its piece gives to its variant and
// its state against the token of the sheet, never against a value written by
// hand: the computed value of the property is compared with the one of the
// token in the theme that is on, so it holds by day and by night.
// docs/agents/testing/web/ui-component-unit-tests.md, «El reparto».

export type ColorProperty =
  | 'color'
  | 'backgroundColor'
  | 'borderTopColor'
  | 'borderBottomColor'
  | 'outlineColor'
  | 'fill'

// A token as the sheet writes it, `color.ink`, or `null` where the sheet says
// «Ninguno»: the property has no colour, which is only said of a background.
export type Expected = Partial<Record<ColorProperty, string | null>>

const TRANSPARENT = 'rgba(0, 0, 0, 0)'

// The value of a colour token in the theme that is on.
export function valueOfToken(token: string, document: Document): string {
  const probe = document.body.appendChild(document.createElement('span'))
  probe.style.color = `var(--${token.replaceAll('.', '-')})`
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

// Throws with every colour that is not its token's. `pseudo` reads the colour
// of a pseudo-element, such as `::placeholder` or `::after`.
export function assertColors(
  element: Element,
  expected: Expected,
  pseudo?: string,
): void {
  const computed = getComputedStyle(element, pseudo)
  const wrong = Object.entries(expected).flatMap(([name, token]) => {
    const property = name as ColorProperty
    const actual = computed[property]
    if (token === null) {
      return actual === TRANSPARENT
        ? []
        : [`${property} es ${actual}, y la ficha dice que no hay`]
    }
    const wanted = valueOfToken(token, element.ownerDocument)
    return actual === wanted
      ? []
      : [`${property} es ${actual}, y ${token} es ${wanted}`]
  })
  if (wrong.length > 0)
    throw new Error(`Colores que no son los de la ficha:\n${wrong.join('\n')}`)
}
