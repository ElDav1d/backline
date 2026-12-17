// Runs one background session and writes down how it went. `lib/session.ts`
// starts it detached, in the worktree and with the session's environment, with
// the file of the run and the prompt. A round of review resumes the session
// the record names.
// A launch that leaves its PR green gets an external review before the PR
// reaches David, and, when the review finds something to fix, one round to
// fix it. The card goes to En revisión when the PR is ready for David.

import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { comment, count, review, toFix, type Outcome } from './lib/review.ts'
import { allRuns, mainRoot, readRun, writeRun, type Run } from './lib/runs.ts'
import { config, hasRoom } from './lib/session.ts'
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
  const view = spawnSync(
    'gh',
    ['pr', 'view', run.branch, '--json', 'number'],
    { cwd: run.worktree, encoding: 'utf8' },
  )
  return parse<{ number: number }>(view.stdout ?? '')?.number ?? null
}

// Reviews the PR and leaves the report in it, also when it finds nothing.
// Gives what it found and the id of the comment, or the comment itself when
// GitHub did not take it.
function externalReview(
  run: Run,
  file: string,
): {
  findings: Outcome
  comment?: string
  unposted?: string
} {
  const pr = pullRequestNumber(run)
  if (pr === null) return { findings: 'no PR number' }
  // The review holds a place under the limit while it lasts, and waits for
  // one.
  while (!hasRoom(mainRoot(run.worktree))) sleep(config().pollSeconds * 1000)
  writeRun(file, { ...readRun(file), reviewing: true })
  let report: ReturnType<typeof review>
  try {
    report = review(run, pr)
  } finally {
    writeRun(file, { ...readRun(file), reviewing: false })
  }
  // `gh pr comment` answers the address of the comment.
  const body = comment(report)
  const posted = spawnSync('gh', ['pr', 'comment', String(pr), '--body', body], {
    cwd: run.worktree,
    encoding: 'utf8',
  })
  process.stderr.write(posted.stderr ?? '')
  const findings = report ? count(report) : 'no report'
  if (posted.status !== 0) return { findings, unposted: body }
  return {
    findings,
    comment: posted.stdout?.match(/#issuecomment-(\d+)/)?.[1],
  }
}

// What `pnpm agents:resume` runs, told to follow the review's comment alone.
// Whether it resumed the agent.
function resumeAgent(root: string, ticket: number, comment: string): boolean {
  return (
    spawnSync(
      process.execPath,
      [join(import.meta.dirname, 'resume.ts'), String(ticket), comment],
      { cwd: root, stdio: 'inherit' },
    ).status === 0
  )
}

// A run without a round, on a branch that already had runs of its ticket, is
// a relaunch by hand after David's review, as the external reviewer skill
// does it: it counts as one more round, and gets no review.
function roundOf(record: Run): number | undefined {
  if (record.round) return record.round
  const earlier = allRuns(mainRoot(record.worktree)).filter(
    (other) =>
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
    // Only the project's configuration and the one MCP server the agents use,
    // not David's own: they doubled the context before the first turn.
    '--setting-sources',
    'project',
    '--strict-mcp-config',
    '--mcp-config',
    join(import.meta.dirname, 'mcp.json'),
  ],
  { cwd: run.worktree, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
)
process.stderr.write(session.stderr ?? '')
const result = parse<Result>(session.stdout ?? '')
const sessionId = result?.session_id ?? resumed
const blocks = sessionId ? hookBlocks(sessionId) : null

// The session no longer counts against the limit once it ends, while the CI
// still runs and the review is made.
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

// The board's own flow puts the card in En revisión as soon as the PR links
// the ticket. A launch takes it back until the PR is ready for David.
const launch = !run.round
const returned = wentBackToDavid(run.worktree, run.ticket)
const card = String(run.ticket)
if (launch && !returned) moveCard(run.worktree, card, BOARD.inProgress)
const ci = ciPassed(run.worktree, run.branch)
const reviewed =
  launch && ci === true && !returned ? externalReview(run, file) : undefined
const findings = reviewed?.findings
writeRun(file, {
  ...readRun(file),
  ciGreenFirstTime: typeof ci === 'boolean' ? ci : null,
  returned,
  ...(findings !== undefined && { review: findings }),
  ...(reviewed?.unposted && { reviewReport: reviewed.unposted }),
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
// whose agent cannot be resumed, or whose report is only in the record. A round only when it ends green: there is no
// second review.
if (!returned && typeof ci === 'boolean') {
  const resumed =
    toFix(findings) &&
    !!reviewed?.comment &&
    resumeAgent(mainRoot(run.worktree), run.ticket, reviewed.comment)
  if (!resumed && (ci || launch)) moveCard(run.worktree, card, BOARD.inReview)
}
