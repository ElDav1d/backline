import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

// The variables that make a session of one kind: background, granted, agent.
export type SessionKind = Record<string, string>

export interface HookResult {
  status: number | null
  stdout: string
  stderr: string
}

const HOOKS = join(import.meta.dirname, '..')
const SESSION_VARIABLES =
  /^(CLAUDECODE|CLAUDE_CODE_CHILD_SESSION|CLAUDE_JOB_DIR|CLAUDE_CODE_REMOTE|BACKLINE_.*|GIT_.*)$/

const temporary: string[] = []
process.on('exit', () => {
  for (const folder of temporary) rmSync(folder, { recursive: true, force: true })
})

export const BACKGROUND: SessionKind = { CLAUDE_JOB_DIR: '/tmp/job' }
export const FOREGROUND: SessionKind = {}

// The environment of a session of the given kind, whatever session runs the tests.
export function environment(kind: SessionKind = FOREGROUND): NodeJS.ProcessEnv {
  const inherited = Object.entries(process.env).filter(
    ([name]) => !SESSION_VARIABLES.test(name),
  )
  return {
    ...Object.fromEntries(inherited),
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.test',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.test',
    ...kind,
  }
}

export function git(directory: string, ...args: string[]): string {
  const result = spawnSync('git', ['-C', directory, ...args], {
    encoding: 'utf8',
    env: environment(),
  })
  if (result.status !== 0)
    throw new Error(`git ${args.join(' ')}: ${result.stderr}`)
  return result.stdout.trim()
}

export function write(root: string, path: string, content = ''): void {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

// Writes a Node script that the tests can run as a command.
export function executable(root: string, path: string, script: string): void {
  write(root, path, `#!/usr/bin/env node\n${script}\n`)
  spawnSync('chmod', ['+x', join(root, path)])
}

// A working copy on the branch `ticket/7-example`, cloned from a remote whose
// main holds `filesOnMain`.
export function workingCopy(filesOnMain: Record<string, string> = {}): string {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'backline-guards-')))
  temporary.push(base)
  const root = join(base, 'work')
  git(base, 'init', '--quiet', '--bare', '--initial-branch=main', 'remote.git')
  git(base, 'clone', '--quiet', 'remote.git', 'work')
  git(root, 'checkout', '--quiet', '-B', 'main')
  write(root, 'README.md', 'example\n')
  for (const [path, content] of Object.entries(filesOnMain))
    write(root, path, content)
  git(root, 'add', '--all')
  git(root, 'commit', '--quiet', '--message', 'initial')
  git(root, 'push', '--quiet', 'origin', 'main')
  git(root, 'switch', '--quiet', '--create', 'ticket/7-example')
  return root
}

export function secondWorkingCopy(root: string): string {
  const tree = join(dirname(root), 'tree')
  git(
    root,
    'worktree',
    'add',
    '--quiet',
    '-b',
    'ticket/8-other',
    tree,
    'origin/main',
  )
  return tree
}

export function runHook(
  name: string,
  input: object,
  env: NodeJS.ProcessEnv = environment(),
): HookResult {
  const result = spawnSync(process.execPath, [join(HOOKS, name)], {
    input: JSON.stringify({ session_id: randomUUID(), ...input }),
    encoding: 'utf8',
    env,
  })
  return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

export function readLines(file: string): string[] {
  try {
    return readFileSync(file, 'utf8').trim().split('\n')
  } catch {
    return []
  }
}
