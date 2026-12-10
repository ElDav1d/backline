import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  environment,
  executable,
  runHook,
  workingCopy,
  write,
  type HookResult,
} from './helpers.ts'

// What the stand-in tools answer for the file being edited.
interface Plan {
  unformatted?: boolean
  eslint?: object[]
  ruff?: object[]
}

interface EditingSession {
  edit(path: string, plan: Plan): HookResult
}

const UNUSED = {
  ruleId: 'no-unused-vars',
  message: "'a' is never used",
  line: 1,
  column: 7,
}
const LOOSE_EQUALITY = {
  ruleId: 'eqeqeq',
  message: "Expected '==='",
  line: 2,
  column: 3,
}
const UNUSED_IMPORT = {
  code: 'F401',
  message: '`os` imported but unused',
  location: { row: 1, column: 8 },
}
const SOURCE = 'const a = 1\nif (b == c) run()\n'
const PAGE = 'apps/web/src/page.ts'
const ROUTE = 'apps/api/src/route.py'

// Stand-ins for the tools of each part. Each one answers what `plan.json` says.
const READ_PLAN = `const plan = JSON.parse(require('node:fs').readFileSync(process.env.PLAN, 'utf8'))`
const PRETTIER = `${READ_PLAN}
process.exit(plan.unformatted ? 1 : 0)`
const ESLINT = `${READ_PLAN}
const messages = plan.eslint ?? []
console.log(JSON.stringify([{ messages }]))
process.exit(messages.length > 0 ? 1 : 0)`
const UV = `${READ_PLAN}
if (process.argv.includes('format')) process.exit(plan.unformatted ? 1 : 0)
const found = plan.ruff ?? []
console.log(JSON.stringify(found))
process.exit(found.length > 0 ? 1 : 0)`

function workingCopyWithTools(): string {
  const root = workingCopy()
  executable(root, 'apps/web/node_modules/.bin/prettier', PRETTIER)
  executable(root, 'apps/web/node_modules/.bin/eslint', ESLINT)
  executable(root, 'bin/uv', UV)
  write(root, PAGE, SOURCE)
  write(root, ROUTE, 'import os\n')
  return root
}

function session(root: string): EditingSession {
  const sessionId = randomUUID()
  const env = {
    ...environment(),
    PLAN: join(root, 'plan.json'),
    PATH: `${join(root, 'bin')}:${process.env.PATH}`,
  }
  return {
    edit(path, plan) {
      write(root, 'plan.json', JSON.stringify(plan))
      return runHook(
        'post-tool-use.ts',
        {
          session_id: sessionId,
          cwd: root,
          tool_name: 'Edit',
          tool_input: { file_path: join(root, path) },
        },
        env,
      )
    },
  }
}

describe('after an agent edits a file', () => {
  it('reports the lint problems of that file', () => {
    const root = workingCopyWithTools()

    const result = session(root).edit(PAGE, { eslint: [UNUSED] })

    assert.equal(result.status, 2)
    assert.match(result.stderr, /apps\/web\/src\/page\.ts/)
    assert.match(result.stderr, /1:7 no-unused-vars: 'a' is never used/)
  })

  it('reports a file that is not formatted', () => {
    const root = workingCopyWithTools()

    const result = session(root).edit(PAGE, { unformatted: true })

    assert.equal(result.status, 2)
    assert.match(result.stderr, /formato/)
  })

  it('says nothing about a clean file', () => {
    const root = workingCopyWithTools()

    const result = session(root).edit(PAGE, {})

    assert.equal(result.status, 0, result.stderr)
  })

  it('says nothing the second time about a problem it already reported', () => {
    const root = workingCopyWithTools()
    const editing = session(root)
    editing.edit(PAGE, { eslint: [UNUSED], unformatted: true })

    const result = editing.edit(PAGE, { eslint: [UNUSED], unformatted: true })

    assert.equal(result.status, 0, result.stderr)
  })

  it('reports only the new problem when an old one is still there', () => {
    const root = workingCopyWithTools()
    const editing = session(root)
    editing.edit(PAGE, { eslint: [UNUSED] })

    const result = editing.edit(PAGE, { eslint: [UNUSED, LOOSE_EQUALITY] })

    assert.equal(result.status, 2)
    assert.match(result.stderr, /eqeqeq/)
    assert.doesNotMatch(result.stderr, /no-unused-vars/)
  })

  it('reports again a problem that was fixed and came back', () => {
    const root = workingCopyWithTools()
    const editing = session(root)
    editing.edit(PAGE, { eslint: [UNUSED] })
    editing.edit(PAGE, {})

    const result = editing.edit(PAGE, { eslint: [UNUSED] })

    assert.equal(result.status, 2)
  })

  it('reports the problems of a Python file of the API', () => {
    const root = workingCopyWithTools()

    const result = session(root).edit(ROUTE, { ruff: [UNUSED_IMPORT] })

    assert.equal(result.status, 2)
    assert.match(result.stderr, /1:8 F401: `os` imported but unused/)
  })

  it('leaves alone a file outside the three parts', () => {
    const root = workingCopyWithTools()
    write(root, 'docs/notes.md', 'notes\n')

    const result = session(root).edit('docs/notes.md', { unformatted: true })

    assert.equal(result.status, 0, result.stderr)
  })

  it('says how to install the tools when they are missing', () => {
    const root = workingCopy()
    write(root, PAGE, SOURCE)

    const result = session(root).edit(PAGE, {})

    assert.equal(result.status, 2)
    assert.match(result.stderr, /pnpm install/)
  })
})
