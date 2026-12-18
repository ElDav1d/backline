// Keeps the images of the captures of each pull request in the branch
// `story-captures` of this repository, one folder per pull request: `pr-12`.
// `publish` replaces the folder of the pull request with the images of `OUT`;
// `remove` deletes it. It only ever pushes to that branch, which it forces:
// its history is always one commit with no parent. It prints `commit=<sha>`.
// Two runs at once would overwrite each other: the workflows serialize them.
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
const tip = git(root, 'fetch', '--quiet', '--depth', '1', 'origin', BRANCH).ok
  ? git(root, 'rev-parse', 'FETCH_HEAD').stdout
  : null
if (tip === null && action === 'remove') process.exit(0)

// The state of the branch, in a folder: the tip, or nothing if it does not
// exist yet.
const work = mkdtempSync(join(tmpdir(), 'captures-'))
if (tip === null) git(root, 'worktree', 'add', '--quiet', '--detach', work)
else git(root, 'worktree', 'add', '--quiet', '--detach', work, tip)
if (tip === null) git(work, 'rm', '--quiet', '--force', '-r', '.')
const target = join(work, folderName)
rmSync(target, { recursive: true, force: true })
if (action === 'publish') {
  mkdirSync(target)
  for (const name of readdirSync(resolve(out)).filter((n) => n.endsWith('.png')))
    cpSync(join(resolve(out), name), join(target, name))
}
git(work, 'add', '--all')
const changed = tip === null || !git(work, 'diff', '--cached', '--quiet').ok

// The history of the branch does not grow: every change is one commit with no
// parent, with the state of all the folders, and the branch is forced to it.
let commit = tip ?? ''
if (changed) {
  commit = git(
    work,
    'commit-tree',
    '-m',
    `${action} the captures of ${folderName}`,
    git(work, 'write-tree').stdout,
  ).stdout
}
git(root, 'worktree', 'remove', '--force', work)
if (changed && !git(root, 'push', '--quiet', '--force', 'origin', `${commit}:refs/heads/${BRANCH}`).ok) {
  console.error(`Could not push to ${BRANCH}`)
  process.exit(1)
}
// What `publish-captures` passes on to the comment: the commit the images are in.
console.log(`commit=${commit}`)
