// Runs one background session and writes down how it went. `lib/session.ts`
// starts it detached, in the worktree and with the session's environment, with
// the file of the run and the prompt. A round of review resumes the session
// the record names.

import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { allRuns, mainRoot, readRun, writeRun } from './lib/runs.ts'
import { sleep } from './lib/sleep.ts'

// What `claude -p --output-format json` answers, as far as the record needs it.
interface Result {
  session_id?: string
  duration_ms?: number
  total_cost_usd?: number
}

// One line of a session's transcript, as far as hooks show in it.
interface Entry {
  attachment?: { type?: string }
  permissionDecision?: { source?: string }
}

const STUCK_LABEL = 'agent-stuck'
const CI_POLLS = 120
const CI_INTERVAL = 30_000

function parse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

// A hook that refuses a tool leaves a decision of source `hook`; one that does
// not let the session stop, or blocks after an edit, leaves a blocking error.
function hookBlocks(sessionId: string): number | null {
  const projects = join(
    process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude'),
    'projects',
  )
  const transcript = readdirSync(projects, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(projects, entry.name, `${sessionId}.jsonl`))
    .find((file) => existsSync(file))
  if (!transcript) return null
  return readFileSync(transcript, 'utf8')
    .split('\n')
    .map((line) => parse<Entry>(line))
    .filter(
      (entry) =>
        entry?.attachment?.type === 'hook_blocking_error' ||
        entry?.permissionDecision?.source === 'hook',
    ).length
}

// Whether the checks of the branch's PR pass, waiting while they run. Null
// when the session left no PR.
function ciPassed(cwd: string, branch: string): boolean | null {
  for (let poll = 0; poll < CI_POLLS; poll++) {
    const result = spawnSync(
      'gh',
      ['pr', 'checks', branch, '--json', 'bucket'],
      { cwd, encoding: 'utf8' },
    )
    if (/no pull requests? found/i.test(result.stderr ?? '')) return null
    const buckets = (
      parse<{ bucket: string }[]>(result.stdout ?? '') ?? []
    ).map(({ bucket }) => bucket)
    if (buckets.length > 0 && !buckets.includes('pending'))
      return buckets.every(
        (bucket) => bucket === 'pass' || bucket === 'skipping',
      )
    sleep(CI_INTERVAL)
  }
  return null
}

function wentBackToDavid(cwd: string, ticket: number): boolean {
  const view = spawnSync(
    'gh',
    [
      'issue',
      'view',
      String(ticket),
      '--json',
      'labels',
      '--jq',
      '.labels[].name',
    ],
    { cwd, encoding: 'utf8' },
  )
  return (view.stdout ?? '').split('\n').includes(STUCK_LABEL)
}

const [file = '', prompt = ''] = process.argv.slice(2)
const run = { ...readRun(file), pid: process.pid }
writeRun(file, run)

// Claude Code reports the cost of the whole session and keeps one transcript,
// so a round only writes down what it adds to the runs before it.
const resumed = run.round ? (run.sessionId ?? null) : null
const spentBefore = allRuns(mainRoot(run.worktree))
  .filter((earlier) => resumed && earlier.sessionId === resumed)
  .reduce((sum, earlier) => sum + (earlier.costUsd ?? 0), 0)
const blocksBefore = resumed ? (hookBlocks(resumed) ?? 0) : 0

const session = spawnSync(
  'claude',
  [
    '-p',
    prompt,
    ...(resumed ? ['--resume', resumed] : []),
    '--model',
    run.model,
    '--effort',
    run.effort,
    '--output-format',
    'json',
    '--permission-mode',
    'bypassPermissions',
  ],
  { cwd: run.worktree, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
)
process.stderr.write(session.stderr ?? '')
const result = parse<Result>(session.stdout ?? '')
const sessionId = result?.session_id ?? resumed
const blocks = sessionId ? hookBlocks(sessionId) : null

// The session no longer counts against the limit once it ends, while the CI
// still runs.
writeRun(file, {
  ...readRun(file),
  endedAt: new Date().toISOString(),
  sessionId,
  durationMs: result?.duration_ms ?? null,
  costUsd:
    result?.total_cost_usd === undefined
      ? null
      : result.total_cost_usd - spentBefore,
  hookBlocks: blocks === null ? null : blocks - blocksBefore,
})
writeRun(file, {
  ...readRun(file),
  ciGreenFirstTime: ciPassed(run.worktree, run.branch),
  returned: wentBackToDavid(run.worktree, run.ticket),
})
