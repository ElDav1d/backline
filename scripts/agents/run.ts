// Runs one background session and writes down how it went. `lib/session.ts`
// starts it detached, in the worktree and with the session's environment, with
// the file of the run and the prompt. A round of review resumes the session
// the record names.
// A launch that leaves its PR green waits for the external review the cloud
// makes before the PR reaches David, and, when the review finds something to
// fix, resumes its agent for one round to fix it. The card goes to En revisión
// when the PR is ready for David.

import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { runClaude } from './lib/claude.ts'
import { externalReview, toFix, type Outcome } from './lib/review.ts'
import {
  allRuns,
  isBuild,
  mainRoot,
  readRun,
  writeRun,
  type Run,
} from './lib/runs.ts'
import { config } from './lib/session.ts'
import { sleep } from './lib/sleep.ts'

const STUCK_LABEL = 'agent-stuck'
const CI_POLLS = 120

function parse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

// Whether the checks of the branch's PR pass, waiting while they run: «no
// PR» when the session left none, and «unknown» when the checks do not end in
// time or gh does not answer.
function ciPassed(cwd: string, branch: string): boolean | 'no PR' | 'unknown' {
  for (let poll = 0; poll < CI_POLLS; poll++) {
    const result = spawnSync(
      'gh',
      ['pr', 'checks', branch, '--json', 'bucket'],
      { cwd, encoding: 'utf8' },
    )
    if (/no pull requests? found/i.test(result.stderr ?? '')) return 'no PR'
    const buckets = (
      parse<{ bucket: string }[]>(result.stdout ?? '') ?? []
    ).map(({ bucket }) => bucket)
    if (buckets.length > 0 && !buckets.includes('pending'))
      return buckets.every(
        (bucket) => bucket === 'pass' || bucket === 'skipping',
      )
    sleep(config().pollSeconds * 1000)
  }
  return 'unknown'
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

function pullRequestNumber(run: Run): number | null {
  const view = spawnSync('gh', ['pr', 'view', run.branch, '--json', 'number'], {
    cwd: run.worktree,
    encoding: 'utf8',
  })
  return parse<{ number: number }>(view.stdout ?? '')?.number ?? null
}

// Waits for the external review, which the cloud makes when the PR is opened
// (docs/agents/guards/launcher.md, «La revisión externa»). Gives what it
// found and the id of the review: `no report` when it does not come in time.
function cloudReview(run: Run): { findings: Outcome; review?: number } {
  const pr = pullRequestNumber(run)
  if (pr === null) return { findings: 'no PR number' }
  const polls = Math.ceil(
    (config().reviewWaitMinutes * 60) / config().pollSeconds,
  )
  for (let poll = 0; poll <= polls; poll++) {
    const found = externalReview(run.worktree, pr)
    if (found) return { findings: found.findings, review: found.id }
    if (poll < polls) sleep(config().pollSeconds * 1000)
  }
  return { findings: 'no report' }
}

// What `pnpm agents:resume` runs, told to follow the external review alone.
// Whether it resumed the agent.
function resumeAgent(root: string, ticket: number, review: number): boolean {
  return (
    spawnSync(
      process.execPath,
      [join(import.meta.dirname, 'resume.ts'), String(ticket), String(review)],
      { cwd: root, stdio: 'inherit' },
    ).status === 0
  )
}

// A run without a round, on a branch that already had runs of its ticket, is
// a relaunch by hand after David's review, as the external reviewer skill
// does it: it counts as one more round, and gets no review. The phases before
// the construction are not runs of the PR, and a construction the chain
// repeats has had no review.
function roundOf(record: Run): number | undefined {
  if (record.round) return record.round
  if (record.repeat) return undefined
  const earlier = allRuns(mainRoot(record.worktree)).filter(
    (other) =>
      isBuild(other) &&
      other.ticket === record.ticket &&
      other.branch === record.branch &&
      other.startedAt < record.startedAt,
  )
  if (earlier.length === 0) return undefined
  return earlier.filter((other) => other.round).length + 1
}

const [file = '', prompt = ''] = process.argv.slice(2)
const recorded = readRun(file)
const round = roundOf(recorded)
const run = { ...recorded, pid: process.pid, ...(round && { round }) }
writeRun(file, run)

// A run whose session has already ended was cut while it waited for the CI or
// for the review: the chain starts it again only for what is left.
if (!run.endedAt) runClaude(file, run, prompt)

// The board's own flow puts the card in En revisión as soon as the PR links
// the ticket. A launch takes it back until the PR is ready for David.
const launch = !run.round
const returned = wentBackToDavid(run.worktree, run.ticket)
const card = String(run.ticket)
if (launch && !returned) moveCard(run.worktree, card, BOARD.inProgress)
const ci = ciPassed(run.worktree, run.branch)
const reviewed =
  launch && ci === true && !returned ? cloudReview(run) : undefined
const findings = reviewed?.findings
writeRun(file, {
  ...readRun(file),
  ciGreenFirstTime: typeof ci === 'boolean' ? ci : null,
  returned,
  ...(findings !== undefined && { review: findings }),
})

// A PR whose CI cannot be known goes to David, saying so, so that it does not
// stay hidden in En curso.
if (!returned && ci === 'unknown') {
  spawnSync(
    'gh',
    [
      'pr',
      'comment',
      run.branch,
      '--body',
      'No se sabe cómo acaba la CI de esta PR: no terminó a tiempo o `gh` no respondió. La PR pasa a David sin la revisión externa.',
    ],
    { cwd: run.worktree, stdio: 'inherit' },
  )
  moveCard(run.worktree, card, BOARD.inReview)
}

// A launch in red goes to David as it is, without a review, and so does one
// whose review does not come in time or whose agent cannot be resumed. A round
// only when it ends green: there is no second review.
if (!returned && typeof ci === 'boolean') {
  const resumed =
    toFix(findings) &&
    !!reviewed?.review &&
    resumeAgent(mainRoot(run.worktree), run.ticket, reviewed.review)
  if (!resumed && (ci || launch)) moveCard(run.worktree, card, BOARD.inReview)
}
