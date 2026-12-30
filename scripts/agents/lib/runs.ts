// The record of the runs: one JSON file per run of a background agent, in
// `.claude/runs/` of the main working copy, which every worktree shares.

import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import type { Block } from './blocks.ts'
import type { Outcome } from './review.ts'

// The four phases that take a ticket to its PR (`chain.ts`).
export type Phase = 'decide' | 'build' | 'verify' | 'close'
export const PHASES: Record<Phase, string> = {
  decide: 'Decidir',
  build: 'Construir',
  verify: 'Verificar',
  close: 'Cerrar',
}

export interface Run {
  ticket: number
  title: string
  // The starting model of the ticket, as its notes say it: its type.
  kind: string
  model: string
  effort: string
  branch: string
  worktree: string
  startedAt: string
  // Which phase of the ticket it is. Records written before the phases have
  // none: they are all constructions.
  phase?: Phase
  // A construction the chain starts again because the one before left no PR.
  // It is not a round: its PR has had no review yet.
  repeat?: boolean
  // Which round of review a resumed run is. A launch has none.
  round?: number
  // The process that runs the session and writes the rest when it ends.
  pid?: number
  endedAt?: string
  // Known from the start of the session, so that one that is cut can be
  // resumed.
  sessionId?: string | null
  durationMs?: number | null
  // What Claude Code reports, in dollars.
  costUsd?: number | null
  // The session stopped because it reached its spending ceiling
  // (`--max-budget-usd`). It is not a stuck ticket: that is `returned`.
  budgetReached?: boolean
  // How many times a hook stopped the session: refused a tool, or did not
  // let it stop.
  hookBlocks?: number | null
  // Each of those times: the hook, the step and what it refused. Records
  // written before it have none.
  blocks?: Block[]
  // The most context the session reached in one answer, in tokens.
  maxContext?: number | null
  // The expert skills the phase loaded, and why any other was left out.
  experts?: string[]
  expertsMissing?: string[]
  // Whether the CI of the PR passed as the agent left it, at the launch or at
  // the end of a round. Null without a PR.
  ciGreenFirstTime?: boolean | null
  // Whether the ticket went back to David with `agent-stuck`.
  returned?: boolean
  // How many findings of each severity the external review of the launch
  // found, or why it found none: it did not come in time, or the PR's number
  // could not be read. Missing when there was no review.
  review?: Outcome
}

// The main working copy, seen from any of its worktrees.
export function mainRoot(directory: string): string {
  const result = spawnSync(
    'git',
    [
      '-C',
      directory,
      'rev-parse',
      '--path-format=absolute',
      '--git-common-dir',
    ],
    { encoding: 'utf8' },
  )
  if (result.status !== 0)
    throw new Error(`${directory} no está en un repositorio de git.`)
  return dirname(result.stdout.trim())
}

export function runsDirectory(root: string): string {
  return join(root, '.claude/runs')
}

export function readRun(file: string): Run {
  return JSON.parse(readFileSync(file, 'utf8')) as Run
}

export function writeRun(file: string, run: Run): void {
  mkdirSync(dirname(file), { recursive: true })
  // Renaming is atomic, so a reader sees the old record or the new one. The
  // temporary name does not end in `.json`: one left behind is not a run.
  const temporary = `${file}.${process.pid}.tmp`
  writeFileSync(temporary, `${JSON.stringify(run, null, 2)}\n`)
  renameSync(temporary, file)
}

// The file of a run, named after its ticket and its start.
export function runFile(root: string, run: Run): string {
  return join(
    runsDirectory(root),
    `${run.ticket}-${run.startedAt.replace(/[:.]/g, '-')}.json`,
  )
}

// Every run with its file.
export function runFiles(root: string): { file: string; run: Run }[] {
  const directory = runsDirectory(root)
  let names: string[]
  try {
    names = readdirSync(directory)
  } catch {
    return []
  }
  return names
    .filter((name) => name.endsWith('.json'))
    .map((name) => join(directory, name))
    .map((file) => ({ file, run: readRun(file) }))
}

export function allRuns(root: string): Run[] {
  return runFiles(root).map(({ run }) => run)
}

// Whether a run built the PR, at its launch or in a round, and is not one of
// the phases around it.
export function isBuild(run: Run): boolean {
  return (run.phase ?? 'build') === 'build'
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

// A run is going on while it has no end and its process lives. Waiting for
// the review of its PR, made in the cloud, holds no place.
export function isRunning(run: Run): boolean {
  return !run.endedAt && run.pid !== undefined && isAlive(run.pid)
}

export function runningRuns(root: string): Run[] {
  return allRuns(root).filter(isRunning)
}
