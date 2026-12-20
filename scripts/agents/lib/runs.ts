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
  // Which round of review a resumed run is. A launch has none.
  round?: number
  // The process that runs the session and writes the rest when it ends.
  pid?: number
  endedAt?: string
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

export function allRuns(root: string): Run[] {
  const directory = runsDirectory(root)
  let names: string[]
  try {
    names = readdirSync(directory)
  } catch {
    return []
  }
  return names
    .filter((name) => name.endsWith('.json'))
    .map((name) => readRun(join(directory, name)))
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
export function runningRuns(root: string): Run[] {
  return allRuns(root).filter(
    (run) =>
      !run.endedAt &&
      run.pid !== undefined &&
      isAlive(run.pid),
  )
}
