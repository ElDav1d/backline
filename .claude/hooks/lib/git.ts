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

// The output of a git command as git wrote it, or null when git fails.
function raw(directory: string, ...args: string[]): string | null {
  const result = spawnSync('git', ['-C', directory, ...args], {
    encoding: 'utf8',
  })
  return result.status === 0 ? result.stdout : null
}

function git(directory: string, ...args: string[]): string | null {
  return raw(directory, ...args)?.trim() ?? null
}

// The paths git lists with `-z`, which writes them as they are: without it,
// git quotes a path that has a letter outside ASCII.
function paths(output: string | null): string[] {
  return (output ?? '').split('\0').filter(Boolean)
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
  return readFrom(root, MAIN_REF, path)
}

// A file as a commit has it, with its lines where they are.
export function readFrom(
  root: string,
  commit: string,
  path: string,
): string | null {
  return raw(root, 'show', `${commit}:${path}`)
}

export function filesIn(root: string, commit: string): string[] {
  return paths(raw(root, 'ls-tree', '-r', '-z', '--name-only', commit))
}

// Every file a commit has changed since it left main.
export function changedIn(root: string, commit: string): string[] {
  const base = git(root, 'merge-base', MAIN_REF, commit) ?? MAIN_REF
  return paths(raw(root, 'diff', '-z', '--no-renames', '--name-only', base, commit))
}

// A commit with its message and the files it changed.
export interface Commit {
  sha: string
  message: string
  files: string[]
}

// Every commit a commit has added since it left main, merges aside.
export function commitsIn(root: string, commit: string): Commit[] {
  const base = git(root, 'merge-base', MAIN_REF, commit) ?? MAIN_REF
  const shas = git(root, 'rev-list', '--no-merges', `${base}..${commit}`)
  return (shas ?? '')
    .split('\n')
    .filter(Boolean)
    .map((sha) => ({
      sha,
      message: raw(root, 'show', '--no-patch', '--format=%B', sha) ?? '',
      files: paths(
        raw(root, 'diff-tree', '--no-commit-id', '--name-only', '-r', '-z', sha),
      ),
    }))
}

// Every file this working copy has changed since it left main: committed,
// staged, unstaged and untracked.
export function changedFiles(root: string): string[] {
  const base = git(root, 'merge-base', MAIN_REF, 'HEAD') ?? MAIN_REF
  const tracked = raw(root, 'diff', '-z', '--no-renames', '--name-only', base)
  const untracked = raw(
    root,
    'ls-files',
    '-z',
    '--others',
    '--exclude-standard',
  )
  return [...new Set([...paths(tracked), ...paths(untracked)])]
}
