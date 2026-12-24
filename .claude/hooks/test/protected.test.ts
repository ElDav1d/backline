import assert from 'node:assert/strict'
import { join } from 'node:path'
import { before, describe, it } from 'node:test'
import {
  BACKGROUND,
  FOREGROUND,
  environment,
  runHook,
  secondWorkingCopy,
  workingCopy,
  write,
  type HookResult,
  type SessionKind,
} from './helpers.ts'

const SWITCH = '.claude/guard-switch.json'
const OPEN = JSON.stringify({ open: true })
const CLOSED = JSON.stringify({ open: false })
const LINT_CONFIG = 'apps/web/eslint.config.js'
const SPECIFICATION = 'specs/permissions.csv'
const MIGRATION_STEPS = 'apps/api/tools/database.py'
const MIGRATION_SETUP = ['apps/api/migrations/env.py', 'apps/api/alembic.ini']
const DEPLOYMENT = [
  'render.yaml',
  'apps/web/vercel.json',
  'apps/api/Dockerfile',
]
const E2E_CONFIGS = [
  'e2e/playwright.config.ts',
  'e2e/playwright.demo.config.ts',
]
const ON_MAIN = {
  [LINT_CONFIG]: '',
  [SPECIFICATION]: '',
  [SWITCH]: OPEN,
  ...Object.fromEntries(DEPLOYMENT.map((path) => [path, ''])),
  ...Object.fromEntries(E2E_CONFIGS.map((path) => [path, ''])),
}
const GRANTED: SessionKind = { ...BACKGROUND, BACKLINE_GUARDS: '1' }

function attemptToWrite(
  root: string,
  path: string,
  kind: SessionKind,
  tool: 'Write' | 'Edit' | 'Read' = 'Write',
): HookResult {
  return runHook(
    'pre-tool-use.ts',
    { cwd: root, tool_name: tool, tool_input: { file_path: join(root, path) } },
    environment(kind),
  )
}

describe('before a session writes a file', () => {
  let root: string
  before(() => {
    root = workingCopy(ON_MAIN)
  })

  const backgrounds: [description: string, kind: SessionKind][] = [
    ['started in the background', BACKGROUND],
    ['running in the cloud', { CLAUDE_CODE_REMOTE: 'true' }],
    ['marked by the launcher', { BACKLINE_BACKGROUND: '1' }],
  ]
  for (const [description, kind] of backgrounds) {
    it(`refuses a protected path to a session ${description}`, () => {
      const result = attemptToWrite(root, SPECIFICATION, kind)

      assert.equal(result.status, 2)
      assert.match(result.stderr, /protegido/)
    })
  }

  it('refuses a background session that edits the guard configuration', () => {
    const result = attemptToWrite(root, LINT_CONFIG, BACKGROUND, 'Edit')

    assert.equal(result.status, 2)
    assert.match(result.stderr, /el lint/)
  })

  for (const path of ['RENDER.yaml', 'apps/web/Vercel.json', 'apps/api/dockerfile']) {
    it(`refuses ${path}, written with other capitals, to a background session`, () => {
      const result = attemptToWrite(root, path, BACKGROUND, 'Edit')

      assert.equal(result.status, 2)
      assert.match(result.stderr, /el despliegue/)
    })
  }

  for (const path of DEPLOYMENT) {
    it(`refuses ${path} to a background session without the grant`, () => {
      const result = attemptToWrite(root, path, BACKGROUND, 'Edit')

      assert.equal(result.status, 2)
      assert.match(result.stderr, /el despliegue/)
    })

    it(`lets a granted session write ${path}`, () => {
      const result = attemptToWrite(root, path, GRANTED)

      assert.equal(result.status, 0, result.stderr)
    })
  }

  for (const path of E2E_CONFIGS) {
    it(`refuses ${path} to a background session without the grant`, () => {
      const result = attemptToWrite(root, path, BACKGROUND, 'Edit')

      assert.equal(result.status, 2)
      assert.match(result.stderr, /las pruebas/)
    })

    it(`lets a granted session write ${path}`, () => {
      const result = attemptToWrite(root, path, GRANTED)

      assert.equal(result.status, 0, result.stderr)
    })
  }

  it('refuses a background session that edits the steps of the migrations rehearsal', () => {
    const steps = workingCopy({ ...ON_MAIN, [MIGRATION_STEPS]: '' })

    const result = attemptToWrite(steps, MIGRATION_STEPS, BACKGROUND, 'Edit')

    assert.equal(result.status, 2)
    assert.match(result.stderr, /las pruebas/)
  })

  for (const setup of MIGRATION_SETUP) {
    it(`refuses a background session that edits ${setup}, which the migrations rehearsal reads`, () => {
      const copy = workingCopy({ ...ON_MAIN, [setup]: '' })

      const result = attemptToWrite(copy, setup, BACKGROUND, 'Edit')

      assert.equal(result.status, 2)
      assert.match(result.stderr, /las pruebas/)
    })
  }

  it('lets a background session write everything else', () => {
    const result = attemptToWrite(root, 'apps/web/src/page.ts', BACKGROUND)

    assert.equal(result.status, 0, result.stderr)
  })

  it('lets a foreground session write a protected path', () => {
    const result = attemptToWrite(root, SPECIFICATION, FOREGROUND)

    assert.equal(result.status, 0, result.stderr)
  })

  it('lets a background session create a protected path that main does not have yet', () => {
    const result = attemptToWrite(
      root,
      'contract-photo/tokens.json',
      BACKGROUND,
    )

    assert.equal(result.status, 0, result.stderr)
  })

  it('lets a granted session write the guard configuration while the switch is open', () => {
    const result = attemptToWrite(root, LINT_CONFIG, GRANTED)

    assert.equal(result.status, 0, result.stderr)
  })

  it('refuses the specifications even to a granted session', () => {
    const result = attemptToWrite(root, SPECIFICATION, GRANTED)

    assert.equal(result.status, 2)
  })

  it('refuses the switch even to a granted session', () => {
    const result = attemptToWrite(root, SWITCH, GRANTED)

    assert.equal(result.status, 2)
  })

  it('refuses a granted session while the switch is closed on main', () => {
    const closed = workingCopy({ ...ON_MAIN, [SWITCH]: CLOSED })

    const result = attemptToWrite(closed, LINT_CONFIG, GRANTED)

    assert.equal(result.status, 2)
    assert.match(result.stderr, /interruptor/)
  })

  it('refuses a granted session when main has no switch', () => {
    const withoutSwitch = workingCopy({ [LINT_CONFIG]: '' })

    const result = attemptToWrite(withoutSwitch, LINT_CONFIG, GRANTED)

    assert.equal(result.status, 2)
  })

  it('reads the switch from main, not from the working copy', () => {
    const closed = workingCopy({ ...ON_MAIN, [SWITCH]: CLOSED })
    write(closed, SWITCH, OPEN)

    const result = attemptToWrite(closed, LINT_CONFIG, GRANTED)

    assert.equal(result.status, 2)
  })

  it('refuses a protected path in a second working copy', () => {
    const tree = secondWorkingCopy(root)

    const result = attemptToWrite(tree, SPECIFICATION, BACKGROUND)

    assert.equal(result.status, 2)
  })

  it('refuses any session that reads a secret', () => {
    const result = attemptToWrite(root, 'apps/api/.env', FOREGROUND, 'Read')

    assert.equal(result.status, 2)
    assert.match(result.stderr, /secretos/)
  })
})
