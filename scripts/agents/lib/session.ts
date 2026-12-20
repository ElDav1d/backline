// What launching and resuming a background agent share: the limit of
// sessions, and how a session is started and written down. The session itself
// runs in `run.ts`, detached, so the command that starts it returns at once.

import { spawn, spawnSync } from 'node:child_process'
import { openSync, readFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { runningRuns, runsDirectory, writeRun, type Run } from './runs.ts'

interface Config {
  maxSessions: number
  // How long the launcher waits between two looks at the CI.
  pollSeconds: number
  // How long the external review may last.
  reviewMinutes: number
  // How long the launcher waits for it once the CI is green: the review's
  // time, and what the cloud needs before and after it.
  reviewWaitMinutes: number
  // The most a session may spend, in dollars, by model: about three times
  // what the record shows a run of that model costs on average.
  budgetUsd: Record<string, number>
}

// `scripts/agents/config.json`, or the file BACKLINE_AGENTS_CONFIG names,
// which is how the tests make the waits short.
export function config(): Config {
  const file =
    process.env.BACKLINE_AGENTS_CONFIG ??
    join(import.meta.dirname, '../config.json')
  return JSON.parse(readFileSync(file, 'utf8')) as Config
}

// The ceiling of a model, the value of `--max-budget-usd`. The only place
// that reads it, so that every headless session gets it from the same file.
// A resumed session reports the cost of the whole session, so each round gets
// the whole ceiling on top of what the session has already spent.
export function budgetFor(model: string, spent = 0): string {
  const budget = config().budgetUsd[model]
  if (budget === undefined) throw new Error(`No hay techo de gasto para ${model}.`)
  return String(Math.round((budget + spent) * 100) / 100)
}

// The model and effort for each starting model a ticket's notes can name
// (plan, «Cómo trabajan los agentes de fondo»).
export const MOST_CAPABLE = { model: 'opus', effort: 'high' }
export const MODELS: Record<string, { model: string; effort: string }> = {
  'El más capaz': MOST_CAPABLE,
  'El intermedio': { model: 'sonnet', effort: 'medium' },
}

// Only these tickets may write the guard configuration (docs/agents/guards.md).
const GRANTED = /^(Entorno|Esqueleto):/

export function refuse(reason: string): never {
  process.stderr.write(`${reason}\n`)
  process.exit(1)
}

export function run(
  command: string,
  args: string[],
  cwd: string,
): { ok: boolean; stdout: string; output: string } {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  return {
    ok: result.status === 0,
    stdout: result.stdout ?? '',
    output: `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`,
  }
}

export function worktreeOf(root: string, ticket: number): string {
  return join(root, '.claude/worktrees', `ticket-${ticket}`)
}

// Whether one more session fits under the limit.
export function hasRoom(root: string): boolean {
  return runningRuns(root).length < config().maxSessions
}

// Refuses when as many sessions as the limit are already running.
export function refuseWithoutRoom(root: string, action: string): void {
  const { maxSessions } = config()
  const running = runningRuns(root).length
  if (running >= maxSessions)
    refuse(
      `Ya hay ${running} sesiones de fondo en marcha, y el tope es ${maxSessions}: no se ${action}.`,
    )
}

// The session runs with Node 24 first in the PATH, marked as background and,
// only for an environment or skeleton ticket, with the grant.
function environmentFor(title: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${dirname(process.execPath)}${delimiter}${process.env.PATH ?? ''}`,
    BACKLINE_BACKGROUND: '1',
  }
  delete env.BACKLINE_GUARDS
  if (GRANTED.test(title)) env.BACKLINE_GUARDS = '1'
  return env
}

// Writes the run down and starts its session. Returns the file of the run.
export function startSession(
  root: string,
  record: Run,
  prompt: string,
): string {
  const file = join(
    runsDirectory(root),
    `${record.ticket}-${record.startedAt.replace(/[:.]/g, '-')}.json`,
  )
  writeRun(file, record)
  const log = openSync(file.replace(/\.json$/, '.log'), 'a')
  spawn(
    process.execPath,
    [join(import.meta.dirname, '../run.ts'), file, prompt],
    {
      cwd: record.worktree,
      detached: true,
      stdio: ['ignore', log, log],
      env: environmentFor(record.title),
    },
  ).unref()
  return file
}
