// @vitest-environment node

import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// The step of the web's check that keeps its CSS to the semantic tokens. The
// rules are the UI package's, and are tested there.
it('rejects in the check a value written by hand, and lets its token through', () => {
  const root = import.meta.dirname
  const { scripts } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8'),
  ) as { scripts: { check: string } }
  const command = scripts.check
    .split('&&')
    .map((step) => step.trim())
    .find((step) => step.startsWith('stylelint '))
  const folder = join(root, 'src/css-probe')
  const lint = (code: string) => {
    writeFileSync(join(folder, 'probe.css'), code)
    return spawnSync(`node_modules/.bin/${command ?? 'false'}`, {
      cwd: root,
      encoding: 'utf8',
      shell: true,
    })
  }
  mkdirSync(folder, { recursive: true })
  try {
    const byHand = lint('a { color: #000; }\n')
    const withToken = lint('a { color: var(--color-ink); }\n')

    expect(byHand.stderr + byHand.stdout).toContain('docs/agents/web.md')
    expect(byHand.status).not.toBe(0)
    expect(withToken.status).toBe(0)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)

it('rejects in the check a class of state, a modifier and `:global` in a module of the web', () => {
  const root = import.meta.dirname
  const { scripts } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8'),
  ) as { scripts: { check: string } }
  const command = scripts.check
    .split('&&')
    .map((step) => step.trim())
    .find((step) => step.startsWith('stylelint '))
  const folder = join(root, 'src/css-probe')
  const lint = (code: string) => {
    writeFileSync(join(folder, 'probe.module.css'), code)
    return spawnSync(`node_modules/.bin/${command ?? 'false'}`, {
      cwd: root,
      encoding: 'utf8',
      shell: true,
    })
  }
  mkdirSync(folder, { recursive: true })
  try {
    for (const code of [
      '.a--b { margin: 0; }\n',
      '.isOpen { margin: 0; }\n',
      ':global(.a) { margin: 0; }\n',
    ]) {
      const linted = lint(code)

      expect(linted.stderr + linted.stdout, code).toContain(
        'docs/agents/web/styles.md, «Los estilos»',
      )
      expect(linted.status, code).not.toBe(0)
    }
    expect(lint('.root { margin: 0; }\n').status).toBe(0)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}, 60_000)
