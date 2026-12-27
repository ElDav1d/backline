import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import stylelint, { type LintResult } from 'stylelint'
import { expect, it } from 'vitest'

const root = join(import.meta.dirname, '..')

function warningsIn([file]: LintResult[]) {
  if (file === undefined) return []
  return file.warnings
}

async function lint(code: string, path = 'src/button/Button.css') {
  const linted = await stylelint.lint({
    code,
    codeFilename: join(root, path),
    configFile: join(root, 'stylelint.config.js'),
  })
  return { errored: linted.errored, warnings: warningsIn(linted.results) }
}

// The declarations, one by one, that the guard lets through or rejects.
async function rejected(declarations: string[]): Promise<string[]> {
  const linted = await Promise.all(
    declarations.map((declaration) => lint(`.button { ${declaration}; }\n`)),
  )
  return declarations.filter((_, index) => linted[index]?.errored)
}

it('rejects a colour written by hand, and lets its token through', async () => {
  const byHand = [
    'color: #ffa400',
    'color: red',
    'background: rgb(0 0 0 / 50%)',
    'color: oklch(0.7 0.1 60)',
    'background: color-mix(in srgb, var(--color-ink), var(--color-surface))',
    'border-color: CanvasText',
    '--button-ink: #000',
    'color: var(--color-ink, black)',
  ]

  expect(await rejected(byHand)).toEqual(byHand)
  expect(await rejected(['color: var(--color-ink)'])).toEqual([])
})

it('rejects a space written by hand, and lets its token through', async () => {
  const byHand = [
    'padding: 8px',
    'margin: 0 1rem',
    'gap: 0.5em',
    'inset: 10%',
    'margin-top: -4px',
    'padding: calc(var(--space-control-block) + 2px)',
  ]

  expect(await rejected(byHand)).toEqual(byHand)
  expect(await rejected(['padding: var(--space-control-block)'])).toEqual([])
})

it('rejects a size written by hand, and lets its token through', async () => {
  const byHand = [
    'min-height: 48px',
    'width: 50%',
    'height: 100dvh',
    'font-size: 1.125rem',
    'font-size: large',
    'line-height: 1.4',
    'font: 700 var(--font-size-body) / 1.4 var(--font-family-work)',
    'border: thick solid var(--color-ink)',
  ]

  expect(await rejected(byHand)).toEqual(byHand)
  expect(
    await rejected([
      'min-height: var(--size-control)',
      'font-size: var(--font-size-body)',
      'line-height: var(--font-leading-body)',
      'border: var(--border-control) solid var(--color-ink)',
    ]),
  ).toEqual([])
})

it('rejects a primitive token, which is not a semantic one', async () => {
  const byHand = ['padding: var(--primitive-space-8)']

  expect(await rejected(byHand)).toEqual(byHand)
})

it('lets through what needs no token', async () => {
  expect(
    await rejected([
      'margin: 0',
      'width: 100%',
      'transform: translateY(-100%)',
      'border: none',
      'font: inherit',
      'margin-inline: auto',
      'color: currentColor',
      'background: transparent',
      'line-height: 0',
      'z-index: 1',
      'transition-duration: 150ms',
    ]),
  ).toEqual([])
  expect(
    await lint('@media (min-width: 40rem) { .button { margin: 0; } }\n'),
  ).toEqual({ errored: false, warnings: [] })
})

it('names the page of the guide where the rule is', async () => {
  const { warnings } = await lint('.button { padding: 8px; }\n')

  expect(warnings.map(({ text }) => text)).toEqual([
    expect.stringContaining('docs/agents/web.md, «Las reglas»'),
  ])
})

it('rejects a comment that turns the guard off without saying why or which rule, and lets one that says both through', async () => {
  const code = (comment: string) =>
    `.button {\n  ${comment}\n  width: 1px;\n}\n`

  const withoutWhy = await lint(
    code('/* stylelint-disable-next-line unit-disallowed-list */'),
  )
  const withoutRule = await lint(
    code('/* stylelint-disable-next-line -- hidden, but read aloud */'),
  )
  const withWhy = await lint(
    code(
      '/* stylelint-disable-next-line unit-disallowed-list -- hidden, but read aloud */',
    ),
  )

  expect(withoutWhy.errored).toBe(true)
  expect(withoutRule.errored).toBe(true)
  expect(withWhy.errored).toBe(false)
})

it('lets only the tokens file write values by hand', async () => {
  const code = ':root { --color-ink: #16181d; }\n'

  const inTokens = await lint(code, 'src/tokens/tokens.css')
  const nextToIt = await lint(code, 'src/tokens/other.css')

  expect(inTokens.errored).toBe(false)
  expect(nextToIt.errored).toBe(true)
})

const MODULE = 'src/button/Button.module.css'

it('rejects in a module a class with a modifier or an element, and lets a name of structure through', async () => {
  const wrong = ['.button--primary', '.button__label', '.root .icon--big']
  const right = ['.root', '.label', '.issue', '.hash', '.pageBar']

  for (const selector of wrong) {
    const linted = await lint(`${selector} { margin: 0; }\n`, MODULE)
    expect(linted.errored, selector).toBe(true)
    expect(linted.warnings[0]?.text).toContain(
      'docs/agents/web/styles.md, «Los estilos»',
    )
  }
  for (const selector of right)
    expect((await lint(`${selector} { margin: 0; }\n`, MODULE)).errored).toBe(
      false,
    )
})

it('rejects in a module a class of state', async () => {
  const wrong = ['.isOpen', '.is-open', '.hasError', '.active', '.activeTab']

  for (const selector of wrong)
    expect(
      (await lint(`${selector} { margin: 0; }\n`, MODULE)).errored,
      selector,
    ).toBe(true)
  expect(
    (await lint(".root[aria-invalid='true'] { margin: 0; }\n", MODULE)).errored,
  ).toBe(false)
})

it('rejects in a module `:global`, and lets a plain stylesheet use its classes', async () => {
  const inModule = await lint(':global(.root) { margin: 0; }\n', MODULE)
  const plain = await lint('.button--primary { margin: 0; }\n')

  expect(inModule.errored).toBe(true)
  expect(inModule.warnings[0]?.text).toContain(
    'docs/agents/web/styles.md, «Los estilos»',
  )
  expect(plain.errored).toBe(false)
})

it('lints in the check the CSS of the sources and of Storybook', () => {
  const { scripts } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8'),
  ) as { scripts: { check: string } }
  const command = scripts.check
    .split('&&')
    .map((step) => step.trim())
    .find((step) => step.startsWith('stylelint '))
  const folders = ['src/css-probe', '.storybook/css-probe']
  try {
    for (const folder of folders) {
      mkdirSync(join(root, folder), { recursive: true })
      writeFileSync(join(root, folder, 'probe.css'), 'a { color: #000; }\n')
    }

    const linted = spawnSync(`node_modules/.bin/${command ?? 'false'}`, {
      cwd: root,
      encoding: 'utf8',
      shell: true,
    })

    for (const folder of folders)
      expect(linted.stderr + linted.stdout).toContain(`${folder}/probe.css`)
    expect(linted.status).not.toBe(0)
  } finally {
    for (const folder of folders)
      rmSync(join(root, folder), { recursive: true, force: true })
  }
}, 60_000)
