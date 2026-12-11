import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { commit, github, runScript, type ScriptResult } from './helpers.ts'

const MATRIX = 'specs/permissions.csv'
const LOG = 'specs/log.md'
const RUNNER = 'apps/api/tests/specs/test_permissions.py'
const BY_AN_AGENT =
  'feat(specs): the matrix\n\nCo-Authored-By: Example Model <noreply@anthropic.com>'
const BY_HAND = 'feat(specs): a row added by hand'
const TICKETS = {
  7: { title: 'Hoja: crear una hoja y abrirla por su enlace' },
  32: { title: 'Especificación: la matriz de permisos' },
}

// The commits of a pull request: the files each one changes and its message.
type Commits = [files: string[], message: string][]

// What the CI answers to a pull request with that description and those
// commits.
function pullRequest(description: string, commits: Commits): ScriptResult {
  const root = workingCopy({ [MATRIX]: '', [LOG]: '' })
  let head = ''
  for (const [files, message] of commits)
    head = commit(
      root,
      Object.fromEntries(files.map((file) => [file, `${message}\n`])),
      message,
    )
  return runScript('specification-commit.ts', root, [head], {
    ...github(root, TICKETS).env,
    PR_BODY: description,
  })
}

describe('a specification pull request', () => {
  it('fails when every commit that changes the specifications comes from an agent session, and says what is missing', () => {
    const result = pullRequest('Closes #32', [[[MATRIX], BY_AN_AGENT]])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /#32, «Especificación: la matriz de permisos»/)
    assert.match(result.stdout, /fuera de una sesión de agente/)
  })

  it('passes with a commit made outside an agent session that changes a table', () => {
    const result = pullRequest('Closes #32', [
      [[MATRIX], BY_AN_AGENT],
      [[MATRIX], BY_HAND],
    ])

    assert.equal(result.status, 0, result.stdout)
  })

  it('passes with a commit made outside an agent session that writes in the log', () => {
    const result = pullRequest('Part of #32', [
      [[MATRIX], BY_AN_AGENT],
      [[LOG], 'docs(specs): the rule I changed and the test that went red'],
    ])

    assert.equal(result.status, 0, result.stdout)
  })

  it('fails when the commit made outside an agent session changes nothing in the specifications', () => {
    const result = pullRequest('Closes #32', [
      [[MATRIX], BY_AN_AGENT],
      [[RUNNER], BY_HAND],
    ])

    assert.equal(result.status, 1)
    assert.match(result.stdout, /fuera de una sesión de agente/)
  })
})

describe('a pull request that is not of a specification', () => {
  it('passes without a commit made outside an agent session', () => {
    const result = pullRequest('Closes #7', [[['apps/web/src/page.ts'], BY_AN_AGENT]])

    assert.equal(result.status, 0, result.stdout)
  })
})
