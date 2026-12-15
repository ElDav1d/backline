import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { commit, github, runScript, type Call } from './helpers.ts'

const CONTRACT = 'apps/api/openapi.json'

// What the CI asks GitHub to do with pull request 12 when it changes those
// files.
function pullRequest(files: Record<string, string>): Call[] {
  const root = workingCopy({ [CONTRACT]: '{}\n' })
  const gitHub = github(root)
  const head = commit(root, files)
  const result = runScript('contract-label.ts', root, ['12', head], gitHub.env)
  assert.equal(result.status, 0, result.stdout)
  return gitHub.calls()
}

describe('the label of a change to the contract', () => {
  it('labels the pull request that changes the stored contract', () => {
    const calls = pullRequest({ [CONTRACT]: '{"paths": {}}\n' })

    assert.deepEqual(calls, [
      [
        'api',
        '--method',
        'POST',
        'repos/{owner}/{repo}/issues/12/labels',
        '-f',
        'labels[]=contract-changed',
      ],
    ])
  })

  it('leaves alone the pull request that does not change it', () => {
    const calls = pullRequest({ 'apps/api/app/main.py': 'changed\n' })

    assert.deepEqual(calls, [])
  })
})
