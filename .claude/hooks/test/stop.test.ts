import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { BOARD } from '../lib/board.ts'
import {
  BACKGROUND,
  FOREGROUND,
  environment,
  executable,
  git,
  readLines,
  runHook,
  workingCopy,
  write,
  type SessionKind,
} from './helpers.ts'

// What the hook answers when a session tries to stop.
type Answer = { decision: 'allow' } | { decision: 'block'; reason: string }

// The arguments of one call to a stand-in command.
type Call = string[]

interface StoppingSession {
  checksRun(): string[]
  ghCalls(): Call[]
  // Tries to stop while the named checks fail.
  stop(failing?: string[]): Answer
}

const LINT_CONFIG = 'apps/web/eslint.config.js'

// Stand-ins for pnpm and gh. Each one writes down how it was called, pnpm
// fails the checks that `failing.json` names, and gh answers the id of the
// ticket's card on the board.
const PNPM = `const fs = require('node:fs')
const script = process.argv[2]
fs.appendFileSync(process.env.CHECKS_RUN, script + '\\n')
if (JSON.parse(fs.readFileSync(process.env.FAILING, 'utf8')).includes(script)) {
  console.log('1 test failed in ' + script)
  process.exit(1)
}`
const GH = `const args = process.argv.slice(2)
require('node:fs').appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
if (args[1] === 'item-add') console.log('ITEM_7')`

function workingCopyThatTouched(...paths: string[]): string {
  const root = workingCopy({ [LINT_CONFIG]: '' })
  executable(root, '../bin/pnpm', PNPM)
  executable(root, '../bin/gh', GH)
  for (const path of paths) write(root, path, 'changed\n')
  return root
}

function session(
  root: string,
  kind: SessionKind = BACKGROUND,
  pathBefore = '',
): StoppingSession {
  const sessionId = randomUUID()
  const checksRun = join(root, '../checks-run')
  const ghCalls = join(root, '../gh-calls')
  const env = {
    ...environment(kind),
    CHECKS_RUN: checksRun,
    FAILING: join(root, '../failing.json'),
    GH_CALLS: ghCalls,
    PATH: `${pathBefore}${join(root, '../bin')}:${process.env.PATH}`,
  }
  return {
    checksRun: () => readLines(checksRun),
    ghCalls: () => readLines(ghCalls).map((line) => JSON.parse(line) as Call),
    stop(failing = []) {
      write(root, '../failing.json', JSON.stringify(failing))
      const result = runHook(
        'stop.ts',
        { session_id: sessionId, cwd: root },
        env,
      )
      return result.stdout
        ? (JSON.parse(result.stdout) as Answer)
        : { decision: 'allow' }
    },
  }
}

function reasonOf(answer: Answer): string {
  assert.equal(answer.decision, 'block')
  return answer.reason
}

describe('when a background agent says it has finished', () => {
  it('lets it stop when the checks of the part it touched pass', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root)

    const answer = agent.stop()

    assert.equal(answer.decision, 'allow')
    assert.deepEqual(agent.checksRun(), ['check:web'])
  })

  it('runs the checks with Node 24 even when the PATH has another node first', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const seen = join(root, '../node-seen')
    executable(
      root,
      '../bin/pnpm',
      `require('node:fs').appendFileSync('${seen}', require('node:child_process').execSync('node --version', { shell: '/bin/sh', encoding: 'utf8' }))`,
    )
    write(root, '../old/node', '#!/bin/sh\necho v23.11.0\n')
    spawnSync('chmod', ['+x', join(root, '../old/node')])
    const agent = session(root, BACKGROUND, `${join(root, '../old')}:`)

    agent.stop()

    assert.match(readLines(seen)[0]!, /^v24\./)
  })

  it('counts a committed change as touching its part', () => {
    const root = workingCopyThatTouched('apps/api/src/route.py')
    git(root, 'add', '--all')
    git(root, 'commit', '--quiet', '--message', 'route')
    const agent = session(root)

    agent.stop()

    assert.deepEqual(agent.checksRun(), ['check:api'])
  })

  it('runs no check when it touched no part', () => {
    const root = workingCopyThatTouched('README.md')
    const agent = session(root)

    const answer = agent.stop()

    assert.equal(answer.decision, 'allow')
    assert.deepEqual(agent.checksRun(), [])
  })

  it('does not let it stop while a check fails, and shows why', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')

    const reason = reasonOf(session(root).stop(['check:web']))

    assert.match(reason, /pnpm check:web/)
    assert.match(reason, /1 test failed in check:web/)
    assert.match(reason, /intento 1 de 3/)
  })

  it('does not let it stop when it changed a protected path through the shell', () => {
    const root = workingCopyThatTouched(LINT_CONFIG)

    const reason = reasonOf(session(root).stop())

    assert.match(reason, /eslint\.config\.js.+protegido/)
  })

  it('sees a protected path that was renamed', () => {
    const root = workingCopy({ [LINT_CONFIG]: 'content\n' })
    executable(root, '../bin/pnpm', PNPM)
    executable(root, '../bin/gh', GH)
    git(root, 'mv', LINT_CONFIG, 'apps/web/eslint.off.js')

    const reason = reasonOf(session(root).stop())

    assert.match(reason, /eslint\.config\.js.+protegido/)
  })

  it('sees a protected path whose name has a letter outside ASCII', () => {
    const specification = 'specs/permisos-por-año.csv'
    const root = workingCopy({ [specification]: '' })
    write(root, specification, 'changed\n')

    const reason = reasonOf(session(root).stop())

    assert.match(reason, /año\.csv.+protegido/)
  })

  it('at the third failed attempt writes it down in the ticket and hands it to David', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root)
    agent.stop(['check:web'])
    agent.stop(['check:web'])

    const answer = agent.stop(['check:web'])

    assert.equal(answer.decision, 'allow')
    // By REST, under the paths of the repository: a cloud session has no
    // GraphQL, which `gh issue` goes through.
    const [comment = [], add, remove] = agent.ghCalls()
    const ticket = 'repos/ElDav1d/backline/issues/7'
    assert.deepEqual(comment.slice(0, 5), [
      'api',
      '-X',
      'POST',
      `${ticket}/comments`,
      '-f',
    ])
    assert.match(comment[5] ?? '', /^body=.*atascado/)
    assert.match(comment[5] ?? '', /1 test failed in check:web/)
    assert.deepEqual(add, [
      'api',
      '-X',
      'POST',
      `${ticket}/labels`,
      '-f',
      'labels[]=agent-stuck',
    ])
    assert.deepEqual(remove, [
      'api',
      '-X',
      'DELETE',
      `${ticket}/labels/ready-for-agent`,
    ])
  })

  it('at the third failed attempt moves the ticket to the blocked column of the board', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root)
    agent.stop(['check:web'])
    agent.stop(['check:web'])

    agent.stop(['check:web'])

    const [, , , add = [], move = []] = agent.ghCalls()
    assert.deepEqual(add.slice(0, 2), ['project', 'item-add'])
    assert.equal(add[add.indexOf('--url') + 1], `${BOARD.issues}7`)
    assert.deepEqual(move, [
      'project',
      'item-edit',
      '--id',
      'ITEM_7',
      '--project-id',
      BOARD.id,
      '--field-id',
      BOARD.status,
      '--single-select-option-id',
      BOARD.blocked,
    ])
  })

  it('does not write in the ticket again once it has handed it over', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root)
    agent.stop(['check:web'])
    agent.stop(['check:web'])
    agent.stop(['check:web'])

    agent.stop(['check:web'])

    assert.equal(agent.ghCalls().length, 5)
  })

  it('starts counting again after the checks pass', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root)
    agent.stop(['check:web'])
    agent.stop(['check:web'])
    agent.stop()

    const reason = reasonOf(agent.stop(['check:web']))

    assert.match(reason, /intento 1 de 3/)
  })
})

describe('when a foreground agent ends its turn', () => {
  it('lets it stop with failing checks, without running them', () => {
    const root = workingCopyThatTouched('apps/web/src/page.ts')
    const agent = session(root, FOREGROUND)

    const answer = agent.stop(['check:web'])

    assert.equal(answer.decision, 'allow')
    assert.deepEqual(agent.checksRun(), [])
  })
})

// Writing a protected path through the shell is not refused before it runs,
// but the hook at the end sees it (docs/agents/guards.md, «Por la terminal no
// se impide, se detecta»).
describe('when a background agent writes a protected path with a script', () => {
  const SWITCH = '.claude/guard-switch.json'
  const SCRIPT = `node -e "require('node:fs').writeFileSync('${LINT_CONFIG}', 'off')"`

  function runScript(kind: SessionKind): StoppingSession {
    const root = workingCopy({
      [LINT_CONFIG]: '',
      [SWITCH]: JSON.stringify({ open: true }),
    })
    executable(root, '../bin/pnpm', PNPM)
    executable(root, '../bin/gh', GH)
    const before = runHook(
      'pre-tool-use.ts',
      { cwd: root, tool_name: 'Bash', tool_input: { command: SCRIPT } },
      environment(kind),
    )
    assert.equal(before.status, 0, before.stderr)
    const script = spawnSync('sh', ['-c', SCRIPT], { cwd: root })
    assert.equal(script.status, 0)
    return session(root, kind)
  }

  it('does not let it stop without the grant', () => {
    const reason = reasonOf(runScript(BACKGROUND).stop())

    assert.match(reason, /eslint\.config\.js.+protegido/)
  })

  it('lets it stop with the grant and the switch open', () => {
    const answer = runScript({ ...BACKGROUND, BACKLINE_GUARDS: '1' }).stop()

    assert.equal(answer.decision, 'allow')
  })
})
