// Turns the token file (two layers, two themes) into CSS custom properties.
// The primitive layer holds values; the semantic layer, one set per theme,
// points at it. Light is the default, dark follows the device, and a
// `data-theme` attribute on the root overrides both. Each set says its
// `color-scheme` too, so that the browser paints its own controls to match.

interface Leaf {
  $value: string
}

interface Group {
  [key: string]: Group | Leaf
}

interface Tokens {
  primitive: Group
  semantic: { light: Group; dark: Group }
}

function isLeaf(node: Group | Leaf): node is Leaf {
  return typeof node.$value === 'string'
}

// Flattens a group into `[name, value]` pairs: `color.paper` -> `color-paper`.
function flatten(group: Group, path: string[] = []): [string, string][] {
  const pairsOf = (key: string, node: Group | Leaf): [string, string][] => {
    if (key.startsWith('$')) return []
    if (isLeaf(node)) return [[[...path, key].join('-'), node.$value]]
    return flatten(node, [...path, key])
  }
  return Object.entries(group).flatMap(([key, node]) => pairsOf(key, node))
}

function resolveReference(value: string, primitives: Set<string>): string {
  const reference = /^{primitive\.(.+)}$/.exec(value)
  if (!reference?.[1]) return value
  const name = reference[1].replaceAll('.', '-')
  if (!primitives.has(name))
    throw new Error(`Unknown token reference: primitive.${reference[1]}`)
  return `var(--primitive-${name})`
}

function block(selector: string, declarations: [string, string][]): string {
  const lines = declarations.map(([name, value]) => `  ${name}: ${value};`)
  return `${selector} {\n${lines.join('\n')}\n}\n`
}

export function tokensToCss(input: unknown): string {
  const tokens = input as Tokens
  const primitives = flatten(tokens.primitive)
  const known = new Set(primitives.map(([name]) => name))
  const semantic = (theme: Group): [string, string][] =>
    flatten(theme).map(([name, value]) => [
      `--${name}`,
      resolveReference(value, known),
    ])
  const themeOf = (scheme: 'light' | 'dark'): [string, string][] => [
    ['color-scheme', scheme],
    ...semantic(tokens.semantic[scheme]),
  ]
  const light = themeOf('light')
  const dark = themeOf('dark')

  return [
    block(':root', [
      ...primitives.map(([name, value]): [string, string] => [
        `--primitive-${name}`,
        value,
      ]),
      ...light,
    ]),
    `@media (prefers-color-scheme: dark) {\n${block(":root:not([data-theme='light'])", dark).replace(/^/gm, '  ').replace(/ +$/gm, '')}}\n`,
    block(":root[data-theme='dark']", dark),
    block(":root[data-theme='light']", light),
  ].join('\n')
}
