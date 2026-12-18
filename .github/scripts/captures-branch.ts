// Keeps the images of the captures of each pull request in the branch
// `story-captures` of this repository, one folder per pull request: `pr-12`.
// `publish` replaces the folder of the pull request with the images of `OUT`;
// `remove` deletes it. It only ever pushes to that branch.
//
// Usage, from a clone whose `origin` can be pushed to:
//   OUT=<folder> PR=<number> node captures-branch.ts publish
//   PR=<number> node captures-branch.ts remove

import { spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const BRANCH = 'story-captures'
const ATTEMPTS = 3

const [action] = process.argv.slice(2)
const out = process.env.OUT ?? ''
const folderName = `pr-${process.env.PR ?? ''}`
if (!/^pr-\d+$/.test(folderName)) throw new Error('PR is required')
if (action !== 'publish' && action !== 'remove')
  throw new Error('Usage: captures-branch.ts publish|remove')
if (action === 'publish' && !out) throw new Error('OUT is required')

function git(cwd: string, ...args: string[]): { ok: boolean; stdout: string } {
  const result = spawnSync(
    'git',
    ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=github-actions[bot]@users.noreply.github.com', ...args],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  )
  return { ok: result.status === 0, stdout: result.stdout.trim() }
}

const root = process.cwd()
for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  const tip = git(root, 'fetch', '--quiet', '--depth', '1', 'origin', BRANCH).ok
    ? git(root, 'rev-parse', 'FETCH_HEAD').stdout
    : null
  if (tip === null && action === 'remove') process.exit(0)
  // The branch does not exist yet: it starts from an empty commit.
  const base =
    tip ??
    git(
      root,
      'commit-tree',
      '-m',
      'Start the branch of the captures',
      git(root, 'hash-object', '-t', 'tree', '/dev/null').stdout,
    ).stdout

  const work = mkdtempSync(join(tmpdir(), 'captures-'))
  git(root, 'worktree', 'add', '--quiet', '--detach', work, base)
  const target = join(work, folderName)
  rmSync(target, { recursive: true, force: true })
  if (action === 'publish') {
    mkdirSync(target)
    for (const name of readdirSync(resolve(out)).filter((n) => n.endsWith('.png')))
      cpSync(join(resolve(out), name), join(target, name))
  }
  git(work, 'add', '--all')
  const changed = !git(work, 'diff', '--cached', '--quiet').ok
  const pushed =
    !changed ||
    (git(work, 'commit', '--quiet', '-m', `${action} the captures of ${folderName}`).ok &&
      git(work, 'push', '--quiet', 'origin', `HEAD:refs/heads/${BRANCH}`).ok)
  git(root, 'worktree', 'remove', '--force', work)
  if (pushed) process.exit(0)
}
console.error(`Could not push to ${BRANCH} in ${ATTEMPTS} attempts`)
process.exit(1)
