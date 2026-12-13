import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  environment,
  executable,
  readLines,
  workingCopy,
  write,
} from '../../../.claude/hooks/test/helpers.ts'
import { readRun, writeRun, type Run } from '../lib/runs.ts'
import { sleep } from '../lib/sleep.ts'

// Each repository removes itself when the tests end, with an exit listener.
process.setMaxListeners(0)

export interface Ticket {
  title: string
  body: string
  labels: string[]
  blockedBy: number
}

// What the stand-in for Claude Code was called with.
export interface Session {
  args: string[]
  cwd: string
  env: Record<string, string | undefined>
}

export interface PullRequest {
  number: number
  state: string
  commits: { committedDate: string }[]
  comments: { createdAt: string }[]
  reviews: { submittedAt?: string }[]
}

// An open PR with a comment after its last commit.
export const REVIEWED: PullRequest = {
  number: 70,
  state: 'OPEN',
  commits: [{ committedDate: '2026-12-09T10:00:00Z' }],
  comments: [{ createdAt: '2026-12-09T11:00:00Z' }],
  reviews: [],
}

export interface Repository {
  root: string
  // Gives the stand-in for gh a ticket to answer.
  ticket(number: number, ticket: Partial<Ticket>): void
  // What `gh pr checks` answers from now on: the buckets of the checks, or no
  // PR at all.
  checks(buckets: string[] | null): void
  // What `gh pr view` answers from now on, or no PR at all.
  pullRequest(pr: Partial<PullRequest> | null): void
  launch(...args: string[]): { status: number | null; output: string }
  resume(...args: string[]): { status: number | null; output: string }
  summary(): string
  sessions(): Session[]
  ghCalls(): string[][]
  dockerCalls(): string[][]
  runs(): Run[]
  // Waits until the launch of a ticket, or one of its rounds, has written
  // everything down.
  finished(number: number, round?: number): Run
  // Writes a run straight into the record.
  record(run: Partial<Run>): void
}

const SCRIPTS = join(import.meta.dirname, '..')
const SESSION_ID = 'session-1'

// Stand-ins for gh, docker and claude. Each one writes down how it was called.
// gh answers from the tickets, checks and PR the test gives it, and claude
// leaves a transcript where a hook refused a tool once and did not let it stop
// once. A resumed session is stopped once more and, like the real one, reports
// the cost of the whole session.
// With HAND_OVER, the session ends as the stop hook leaves a stuck ticket.
const GH = `const fs = require('node:fs')
const args = process.argv.slice(2)
fs.appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
const fixture = (name) => JSON.parse(fs.readFileSync(process.env.FIXTURES + '/' + name, 'utf8'))
if (args[0] === 'issue' && args[1] === 'view') {
  const ticket = fixture('ticket-' + args[2] + '.json')
  if (args.includes('--jq')) console.log(ticket.labels.join('\\n'))
  else console.log(JSON.stringify({ title: ticket.title, body: ticket.body, labels: ticket.labels.map((name) => ({ name })) }))
} else if (args[0] === 'api') {
  console.log(fixture('ticket-' + args[1].split('/').pop() + '.json').blockedBy)
} else if (args[1] === 'item-add') {
  console.log('ITEM_' + args[args.indexOf('--url') + 1].split('/').pop())
} else if (args[0] === 'pr' && args[1] === 'checks') {
  const buckets = fixture('checks.json')
  if (buckets === null) { console.error('no pull requests found for branch'); process.exit(1) }
  console.log(JSON.stringify(buckets.map((bucket) => ({ bucket }))))
} else if (args[0] === 'pr' && args[1] === 'view') {
  const pr = fixture('pr.json')
  if (pr === null) { console.error('no pull requests found for branch'); process.exit(1) }
  console.log(JSON.stringify(pr))
}`
const DOCKER = `require('node:fs').appendFileSync(process.env.DOCKER_CALLS, JSON.stringify(process.argv.slice(2)) + '\\n')`
const CLAUDE = `const fs = require('node:fs')
const { BACKLINE_BACKGROUND, BACKLINE_GUARDS, DATABASE_URL, PATH } = process.env
fs.appendFileSync(process.env.CLAUDE_CALLS, JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), env: { BACKLINE_BACKGROUND, BACKLINE_GUARDS, DATABASE_URL, PATH } }) + '\\n')
const projects = process.env.CLAUDE_CONFIG_DIR + '/projects/some-project'
fs.mkdirSync(projects, { recursive: true })
const resumed = process.argv.includes('--resume')
const transcript = projects + '/${SESSION_ID}.jsonl'
if (resumed) fs.appendFileSync(transcript, JSON.stringify({ type: 'attachment', attachment: { type: 'hook_blocking_error', hookName: 'Stop' } }) + '\\n')
else fs.writeFileSync(transcript, [
  { type: 'user', message: { role: 'user', content: 'hola' } },
  { type: 'user', permissionDecision: { decision: 'reject', source: 'hook' } },
  { type: 'attachment', attachment: { type: 'hook_success', hookName: 'PostToolUse:Edit' } },
  { type: 'attachment', attachment: { type: 'hook_blocking_error', hookName: 'Stop' } },
].map((entry) => JSON.stringify(entry)).join('\\n') + '\\n')
if (process.env.HAND_OVER) {
  const file = process.env.FIXTURES + '/ticket-' + process.env.HAND_OVER + '.json'
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), labels: ['agent-stuck'] }))
}
console.log(JSON.stringify({ type: 'result', session_id: '${SESSION_ID}', duration_ms: 1234, total_cost_usd: resumed ? 0.75 : 0.5 }))`

export const READY: Partial<Ticket> = {
  title: 'Hoja: crear una hoja',
  body: '## Criterios de aceptación\n\n- [ ] Se crea\n\n## Notas\n\n- **Modelo de partida:** El más capaz\n',
  labels: ['ready-for-agent'],
  blockedBy: 0,
}

export function repository(variables: Record<string, string> = {}): Repository {
  const root = workingCopy()
  const base = dirname(root)
  const fixtures = join(base, 'fixtures')
  const calls = (name: string) => join(base, name)
  executable(root, '../bin/gh', GH)
  executable(root, '../bin/docker', DOCKER)
  executable(root, '../bin/claude', CLAUDE)
  write(fixtures, 'checks.json', JSON.stringify(['pass']))
  write(fixtures, 'pr.json', JSON.stringify(REVIEWED))
  const env = {
    ...environment(),
    PATH: `${join(base, 'bin')}:${process.env.PATH}`,
    FIXTURES: fixtures,
    GH_CALLS: calls('gh-calls'),
    DOCKER_CALLS: calls('docker-calls'),
    CLAUDE_CALLS: calls('claude-calls'),
    CLAUDE_CONFIG_DIR: join(base, 'claude-config'),
    ...variables,
  }
  const node = (script: string, args: string[]) =>
    spawnSync(process.execPath, [join(SCRIPTS, script), ...args], {
      cwd: root,
      env,
      encoding: 'utf8',
    })
  const runsDirectory = join(root, '.claude/runs')
  const runs = (): Run[] =>
    existsSync(runsDirectory)
      ? readdirSync(runsDirectory)
          .filter((name) => name.endsWith('.json'))
          .map((name) => readRun(join(runsDirectory, name)))
      : []
  const json = (file: string) => readLines(file).map((line) => JSON.parse(line))
  const command = (script: string, args: string[]) => {
    const result = node(script, args)
    return { status: result.status, output: `${result.stdout}${result.stderr}` }
  }
  return {
    root,
    ticket: (number, ticket) =>
      write(
        fixtures,
        `ticket-${number}.json`,
        JSON.stringify({ ...READY, ...ticket }),
      ),
    checks: (buckets) =>
      write(fixtures, 'checks.json', JSON.stringify(buckets)),
    pullRequest: (pr) =>
      write(
        fixtures,
        'pr.json',
        JSON.stringify(pr && { ...REVIEWED, ...pr }),
      ),
    launch: (...args) => command('launch.ts', args),
    resume: (...args) => command('resume.ts', args),
    summary: () => node('summary.ts', []).stdout,
    sessions: () => json(calls('claude-calls')) as Session[],
    ghCalls: () => json(calls('gh-calls')) as string[][],
    dockerCalls: () => json(calls('docker-calls')) as string[][],
    runs,
    finished(number, round) {
      for (let wait = 0; wait < 150; wait++) {
        const run = runs().find(
          (run) => run.ticket === number && run.round === round,
        )
        if (run?.returned !== undefined) return run
        sleep(100)
      }
      throw new Error(`La ejecución del #${number} no ha terminado.`)
    },
    record(run) {
      mkdirSync(runsDirectory, { recursive: true })
      const startedAt = run.startedAt ?? new Date().toISOString()
      writeRun(join(runsDirectory, `${run.ticket}-${startedAt}.json`), {
        ticket: 1,
        title: 'Hoja: algo',
        kind: 'El más capaz',
        model: 'opus',
        effort: 'high',
        branch: 'ticket/1-something',
        worktree: root,
        startedAt,
        ...run,
      })
    },
  }
}
