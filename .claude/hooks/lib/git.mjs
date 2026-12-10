import { spawnSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'

const MAIN_REF = 'origin/main'

function git(directory, ...args) {
  const result = spawnSync('git', ['-C', directory, ...args], {
    encoding: 'utf8',
  })
  return result.status === 0 ? result.stdout.trim() : null
}

function nearestDirectory(file) {
  let directory = dirname(file)
  while (!existsSync(directory) && dirname(directory) !== directory)
    directory = dirname(directory)
  return directory
}

export function workingCopyRoot(directory) {
  return git(directory, 'rev-parse', '--show-toplevel')
}

// Where a file sits inside its working copy. The file may not exist yet, and
// git answers with real paths, so the folder is resolved before comparing.
export function locate(file) {
  const existing = nearestDirectory(file)
  const directory = realpathSync(existing)
  const root = workingCopyRoot(directory)
  if (!root) return null
  const real = join(directory, relative(existing, file))
  return { root, path: relative(root, real).split(sep).join('/') }
}

export function currentBranch(directory) {
  return git(directory, 'rev-parse', '--abbrev-ref', 'HEAD')
}

export function hasMainRef(root) {
  return git(root, 'rev-parse', '--verify', '--quiet', MAIN_REF) !== null
}

export function existsOnMain(root, path) {
  return git(root, 'cat-file', '-e', `${MAIN_REF}:${path}`) !== null
}

export function readFromMain(root, path) {
  return git(root, 'show', `${MAIN_REF}:${path}`)
}

// Every file this working copy has changed since it left main: committed,
// staged, unstaged and untracked.
export function changedFiles(root) {
  const base = git(root, 'merge-base', MAIN_REF, 'HEAD') ?? MAIN_REF
  const tracked = git(root, 'diff', '--name-only', base) ?? ''
  const untracked =
    git(root, 'ls-files', '--others', '--exclude-standard') ?? ''
  return [...new Set(`${tracked}\n${untracked}`.split('\n').filter(Boolean))]
}
