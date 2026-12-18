import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { git, workingCopy, write } from '../../../.claude/hooks/test/helpers.ts'
import { runScript } from './helpers.ts'

// The files that the branch of the captures has in the remote.
function onBranch(root: string): string[] {
  const remote = join(dirname(root), 'remote.git')
  return git(remote, 'ls-tree', '-r', '--name-only', 'story-captures')
    .split('\n')
    .filter(Boolean)
}

function run(root: string, action: string, pr: string): string {
  const result = runScript('captures-branch.ts', root, [action], {
    OUT: join(root, '../captures'),
    PR: pr,
  })
  assert.equal(result.status, 0, result.stdout)
  return result.stdout.match(/^commit=(\w+)$/m)?.[1] ?? ''
}

describe('the branch of the captures', () => {
  it('keeps the images of each pull request in its own folder, and only of that', () => {
    const root = workingCopy()
    write(root, '../captures/A-empty.photo.png', 'photo')
    write(root, '../captures/captures.json', '{}')

    run(root, 'publish', '12')
    write(root, '../captures/B-rest.story.png', 'story')
    run(root, 'publish', '13')

    assert.deepEqual(onBranch(root), [
      'pr-12/A-empty.photo.png',
      'pr-13/A-empty.photo.png',
      'pr-13/B-rest.story.png',
    ])
  })

  it('replaces the images of the pull request when it is published again', () => {
    const root = workingCopy()
    write(root, '../captures/old.story.png')
    run(root, 'publish', '12')
    rmSync(join(root, '../captures/old.story.png'))
    write(root, '../captures/new.story.png')

    run(root, 'publish', '12')

    assert.deepEqual(onBranch(root), ['pr-12/new.story.png'])
  })

  it('deletes the folder of a pull request when it closes', () => {
    const root = workingCopy()
    write(root, '../captures/A.photo.png')
    run(root, 'publish', '12')
    run(root, 'publish', '13')

    run(root, 'remove', '12')

    assert.deepEqual(onBranch(root), ['pr-13/A.photo.png'])
  })

  it('keeps the history of the branch in one commit with no parent', () => {
    const root = workingCopy()
    write(root, '../captures/A.photo.png')
    run(root, 'publish', '12')
    run(root, 'publish', '13')
    run(root, 'remove', '12')

    const remote = join(dirname(root), 'remote.git')
    assert.equal(git(remote, 'rev-list', '--count', 'story-captures'), '1')
  })

  it('answers the commit that has the images', () => {
    const root = workingCopy()
    write(root, '../captures/A.photo.png')

    const commit = run(root, 'publish', '12')

    const remote = join(dirname(root), 'remote.git')
    assert.equal(git(remote, 'rev-parse', 'story-captures'), commit)
  })

  it('does nothing when the branch does not exist', () => {
    const root = workingCopy()

    run(root, 'remove', '12')

    assert.throws(() => onBranch(root))
  })
})
