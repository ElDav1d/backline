// The working copy of a phase: without a branch, out of the way of the one
// where the agent builds, and removed at the end with everything the session
// started in it. A chain that was cut leaves its copy: the next one of the
// same phase removes it first.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, realpathSync, rmSync } from 'node:fs'
import { join, sep } from 'node:path'
import { run } from './session.ts'
import { sleep } from './sleep.ts'

// How long a process of the copy has to end when it is asked to.
const GRACE_MS = 2_000

export function openCopy(root: string, name: string, commit: string): string {
  const folder = join(root, '.claude/worktrees', name)
  closeCopy(root, folder)
  run('git', ['fetch', '--quiet', 'origin'], root)
  // `--force` takes a folder git still remembers and that is no longer there.
  const added = run(
    'git',
    ['worktree', 'add', '--quiet', '--force', '--detach', folder, commit],
    root,
  )
  if (!added.ok)
    throw new Error(`No se puede crear la copia ${folder}:\n${added.output}`)
  return folder
}

export function closeCopy(root: string, folder: string): void {
  if (!existsSync(folder)) return
  stopProcesses(realpathSync(folder))
  dropDatabases(root, databasesOf(folder))
  run('git', ['worktree', 'remove', '--force', folder], root)
  rmSync(folder, { recursive: true, force: true })
}

// The start of the name of every database of a copy, the one the API gives
// them (`database_name`, in apps/api/tools/database.py).
export function databasesOf(folder: string): string {
  const api = join(realpathSync(folder), 'apps/api')
  const copy = createHash('sha256').update(api).digest('hex').slice(0, 8)
  return `backline_${copy}_`
}

// The processes that run inside the folder: the servers the session left on.
function processesIn(folder: string): number[] {
  const listed = run('lsof', ['-w', '-a', '-d', 'cwd', '-F', 'pn'], '/').stdout
  let pid = 0
  const found: number[] = []
  for (const field of listed.split('\n')) {
    if (field.startsWith('p')) pid = Number(field.slice(1))
    const path = field.startsWith('n') ? field.slice(1) : ''
    if (path === folder || path.startsWith(`${folder}${sep}`)) found.push(pid)
  }
  return found.filter((it) => it !== process.pid)
}

function stopProcesses(folder: string): void {
  for (const signal of ['SIGTERM', 'SIGKILL'] as const) {
    const running = processesIn(folder)
    if (running.length === 0) return
    for (const pid of running)
      try {
        process.kill(pid, signal)
      } catch {
        // It has ended meanwhile.
      }
    if (signal === 'SIGTERM') sleep(GRACE_MS)
  }
}

// In the PostgreSQL every copy shares. Without it running there is nothing to
// drop.
function dropDatabases(root: string, prefix: string): void {
  const psql = (query: string) =>
    spawnSync(
      'docker',
      [
        'compose',
        '-f',
        join(root, 'apps/api/compose.yaml'),
        'exec',
        '-T',
        'postgres',
        'psql',
        '-U',
        'postgres',
        '-Atc',
        query,
      ],
      { cwd: root, encoding: 'utf8', timeout: 30_000 },
    ).stdout ?? ''
  const names = psql(
    `select datname from pg_database where starts_with(datname, '${prefix}')`,
  )
  for (const name of names.split('\n').filter((it) => it.startsWith(prefix)))
    psql(`drop database if exists "${name}" with (force)`)
}
