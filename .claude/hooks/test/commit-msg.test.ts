import assert from 'node:assert/strict'
import { spawnSync, type SpawnSyncReturns } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  FOREGROUND,
  environment,
  git,
  secondWorkingCopy,
  workingCopy,
  type SessionKind,
} from './helpers.ts'

const HOOKS = '.githooks'
const AGENT: SessionKind = { CLAUDECODE: '1' }
const CO_AUTHOR = 'Co-Authored-By: Example Model <noreply@anthropic.com>'

function install(root: string): void {
  spawnSync('sh', [`${HOOKS}/install`], { cwd: root, env: environment() })
}

// A working copy that tracks the hooks of this repository and has run their
// installer, as `pnpm install` does.
function workingCopyWithHooks(): string {
  const tracked = (name: string): string =>
    readFileSync(join(import.meta.dirname, '../../..', HOOKS, name), 'utf8')
  const root = workingCopy({
    [`${HOOKS}/commit-msg`]: tracked('commit-msg'),
    [`${HOOKS}/install`]: tracked('install'),
  })
  git(root, 'update-index', '--chmod=+x', `${HOOKS}/commit-msg`)
  git(root, 'commit', '--quiet', '--message', 'executable hook')
  git(root, 'push', '--quiet', 'origin', 'HEAD:main')
  git(root, 'reset', '--quiet', '--hard')
  install(root)
  return root
}

function commit(
  directory: string,
  message: string,
  kind: SessionKind,
): SpawnSyncReturns<string> {
  return spawnSync(
    'git',
    ['-C', directory, 'commit', '--allow-empty', '--message', message],
    { encoding: 'utf8', env: environment(kind) },
  )
}

describe('when a commit is made', () => {
  it('refuses one from an agent session that lacks the co-author line', () => {
    const root = workingCopyWithHooks()

    const result = commit(root, 'feat: example', AGENT)

    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /línea de coautoría/)
  })

  it('accepts one from an agent session that carries the co-author line', () => {
    const root = workingCopyWithHooks()

    const result = commit(root, `feat: example\n\n${CO_AUTHOR}`, AGENT)

    assert.equal(result.status, 0, result.stderr)
  })

  it('accepts one without the line from a terminal with no agent', () => {
    const root = workingCopyWithHooks()

    const result = commit(root, 'feat: example', FOREGROUND)

    assert.equal(result.status, 0, result.stderr)
  })

  it('refuses one after a tool had pointed git at the hooks of another folder', () => {
    const root = workingCopyWithHooks()
    git(root, 'config', 'core.hooksPath', '/nowhere/.githooks')
    install(root)

    const result = commit(root, 'feat: example', AGENT)

    assert.notEqual(result.status, 0)
  })

  it('refuses one without the line in a second working copy', () => {
    const tree = secondWorkingCopy(workingCopyWithHooks())

    const result = commit(tree, 'feat: example', AGENT)

    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /línea de coautoría/)
  })
})
