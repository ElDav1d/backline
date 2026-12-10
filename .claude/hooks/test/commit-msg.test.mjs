import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  FOREGROUND,
  environment,
  git,
  secondWorkingCopy,
  workingCopy,
} from './helpers.mjs'

const HOOK = '.githooks/commit-msg'
const AGENT = { CLAUDECODE: '1' }
const CO_AUTHOR = 'Co-Authored-By: Example Model <noreply@anthropic.com>'

function workingCopyWithHooks() {
  const hook = readFileSync(join(import.meta.dirname, '../../..', HOOK), 'utf8')
  const root = workingCopy({ [HOOK]: hook })
  spawnSync('chmod', ['+x', join(root, HOOK)])
  git(root, 'update-index', '--chmod=+x', HOOK)
  git(root, 'commit', '--quiet', '--message', 'executable hook')
  git(root, 'push', '--quiet', 'origin', 'HEAD:main')
  git(root, 'config', 'core.hooksPath', '.githooks')
  return root
}

function commit(directory, message, kind) {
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

  it('refuses one without the line in a second working copy', () => {
    const tree = secondWorkingCopy(workingCopyWithHooks())

    const result = commit(tree, 'feat: example', AGENT)

    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /línea de coautoría/)
  })
})
