// Writes down the props each test of the web renders a component of the UI
// package with, for the check that every story of the package is a state a
// screen uses (`ui-package.ts`). One file per test file, in
// `coverage/ui-renders/`, which the run with coverage empties first.

import { randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { afterAll, vi } from 'vitest'
import { entriesOf, propsOf, type Render } from '../../ui-package.ts'

export type Component = (props: Record<string, unknown>) => ReactNode

const WEB = join(import.meta.dirname, '..', '..')
const FOLDER = join(WEB, 'coverage', 'ui-renders')

const renders = new Set<string>()

// The component, rendering as it did, and adding to `written` how it is
// rendered each time.
export function writingDown(
  component: Component,
  written: Set<string>,
): Component {
  return (props) => {
    const render: Render = { component: component.name, props: propsOf(props) }
    written.add(JSON.stringify(render))
    return component(props)
  }
}

for (const { specifier } of entriesOf(join(WEB, '..', '..', 'packages', 'ui')))
  vi.doMock(specifier, async () => {
    const actual = await vi.importActual<Record<string, unknown>>(specifier)
    const exportedAs = (name: string, exported: unknown) => {
      if (typeof exported === 'function' && /^[A-Z]/.test(name))
        return writingDown(exported as Component, renders)
      return exported
    }
    return Object.fromEntries(
      Object.entries(actual).map(([name, exported]) => [
        name,
        exportedAs(name, exported),
      ]),
    )
  })

afterAll(() => {
  if (renders.size === 0) return
  mkdirSync(FOLDER, { recursive: true })
  writeFileSync(
    join(FOLDER, `${randomUUID()}.json`),
    `[${[...renders].join(',')}]`,
  )
})
