import { spawnSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'

// A file seen from its working copy: the root of the copy and the path of the
// file under it, with forward slashes.
export interface Located {
  root: string
  path: string
}

const MAIN_REF = 'origin/main'

// The output of a git command, or null when git fails.
function git(directory: string, ...args: string[]): string | null {
  const result = spawnSync('git', ['-C', directory, ...args], {
    encoding: 'utf8',
  })
  return result.status === 0 ? result.stdout.trim() : null
}

function nearestDirectory(file: string): string {
  let directory = dirname(file)
  while (!existsSync(directory) && dirname(directory) !== directory)
    directory = dirname(directory)
  return directory
}

export function workingCopyRoot(directory: string): string | null {
  return git(directory, 'rev-parse', '--show-toplevel')
}

// Where a file sits inside its working copy. The file may not exist yet, and
// git answers with real paths, so the folder is resolved before comparing.
export function locate(file: string): Located | null {
  const existing = nearestDirectory(file)
  const directory = realpathSync(existing)
  const root = workingCopyRoot(directory)
  if (!root) return null
  const real = join(directory, relative(existing, file))
  return { root, path: relative(root, real).split(sep).join('/') }
}

export function currentBranch(directory: string): string | null {
  return git(directory, 'rev-parse', '--abbrev-ref', 'HEAD')
}

export function hasMainRef(root: string): boolean {
  return git(root, 'rev-parse', '--verify', '--quiet', MAIN_REF) !== null
}

export function existsOnMain(root: string, path: string): boolean {
  return git(root, 'cat-file', '-e', `${MAIN_REF}:${path}`) !== null
}

export function readFromMain(root: string, path: string): string | null {
  return git(root, 'show', `${MAIN_REF}:${path}`)
}

// Every file this working copy has changed since it left main: committed,
// staged, unstaged and untracked.
export function changedFiles(root: string): string[] {
  const base = git(root, 'merge-base', MAIN_REF, 'HEAD') ?? MAIN_REF
  const tracked = git(root, 'diff', '--name-only', base) ?? ''
  const untracked =
    git(root, 'ls-files', '--others', '--exclude-standard') ?? ''
  return [...new Set(`${tracked}\n${untracked}`.split('\n').filter(Boolean))]
}
