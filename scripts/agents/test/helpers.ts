import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  environment,
  executable,
  readLines,
  workingCopy,
  write,
} from '../../../.claude/hooks/test/helpers.ts'
import { comment, count, mark, order } from '../lib/review.ts'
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
  // In a chain of phases: the commit and the branch it ran on, and the expert
  // skills of its plugin.
  head?: string
  branch?: string
  skills?: string[]
}

// What each session of a chain does, in order. A phase answers with what the
// test gives it, with nothing if it is null, or is cut together with the chain.
// A construction opens its PR, or does not, or is cut after opening it.
export interface Script {
  decide?: (object | null | 'cut')[]
  build?: ('pr' | 'nothing' | 'stuck' | 'cut with its PR open')[]
  verify?: (object | null | 'cut')[]
  close?: (object | null | 'cut')[]
}

export interface PullRequest {
  number: number
  state: string
  body?: string
  headRefOid?: string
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

// What the external review answers: its report and its findings.
export interface Review {
  report: string
  findings: { severity: string; where: string; what: string }[]
}

export const NOTHING_FOUND: Review = { report: 'Todo en orden.', findings: [] }

export function finding(severity: string): Review['findings'][number] {
  return { severity, where: 'apps/api/x.py:1', what: 'Algo pasa.' }
}

export interface Repository {
  root: string
  // The environment its scripts run with: the stand-ins first in the PATH.
  env: NodeJS.ProcessEnv
  // Gives the stand-in for gh a ticket to answer.
  ticket(number: number, ticket: Partial<Ticket>): void
  // What `gh pr checks` answers from now on: the buckets of the checks, or no
  // PR at all.
  checks(buckets: string[] | null): void
  // What `gh pr view` answers from now on, or no PR at all.
  pullRequest(pr: Partial<PullRequest> | null): void
  // The external review the cloud leaves in the PR from now on, made of this
  // report, or none at all.
  review(review: Review | null): void
  // The comments of the PR, who wrote them and what they say.
  discussion(comments: { login: string; body: string }[]): void
  launch(...args: string[]): { status: number | null; output: string }
  // Relaunches the agent of a ticket by hand on its branch, as the external
  // reviewer skill does: a new record without a round, and run.ts.
  relaunch(number: number): void
  resume(...args: string[]): { status: number | null; output: string }
  // From now on the sessions follow this script, there is no PR until one
  // opens it, and each one has an id of its own.
  script(script: Script): void
  phases(...args: string[]): { status: number | null; output: string }
  // Waits until the chain of a ticket has ended. Gives its log.
  chained(number: number): string
  // What GitHub has now of a ticket and of the PR.
  ticketNow(number: number): { body: string; labels: string[] }
  prNow(): PullRequest | null
  // The databases the shared PostgreSQL has from now on.
  databases(names: string[]): void
  caffeinateCalls(): string[][]
  summary(): string
  guides(): string
  // The PRs gh knows from now on: the files each one changed, by its branch.
  prFiles(byBranch: Record<string, string[]>): void
  cloudPrompt(...args: string[]): { status: number | null; output: string }
  // The sessions of the agent.
  sessions(): Session[]
  ghCalls(): string[][]
  // The bodies of the comments left in the PR.
  comments(): string[]
  // The columns the ticket's card was put in, in order.
  columns(): string[]
  dockerCalls(): string[][]
  runs(): Run[]
  // Waits until the launch of a ticket, or one of its rounds, has written
  // everything down.
  finished(number: number, round?: number): Run
  // Waits until the process of that run has ended too, with all it does after
  // writing the record down.
  settled(number: number, round?: number): Run
  // Writes a run straight into the record.
  record(run: Partial<Run>): void
}

const SCRIPTS = join(import.meta.dirname, '..')
const SESSION_ID = 'session-1'
// How long a test waits for a run of the launcher to end. The launcher starts
// a stand-in for every poll, up to 120 for the CI: on a busy machine that is
// well over 15 seconds.
const RUN_WAIT_MS = 90_000

// Stand-ins for gh, docker and claude. Each one writes down how it was called.
// gh answers from the tickets, checks and PR the test gives it, and claude
// leaves a transcript where a hook refused a tool once and did not let it stop
// once. A resumed session is stopped once more and, like the real one, reports
// the cost of the whole session. The reviews of the PR are those the test
// gives gh: the external review is the one the cloud would leave.
// With HAND_OVER, the session ends as the stop hook leaves a stuck ticket.
// With ROUND_RED, a resumed session leaves the CI of its PR in red.
const GH = `const fs = require('node:fs')
const args = process.argv.slice(2)
fs.appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
const fixture = (name) => JSON.parse(fs.readFileSync(process.env.FIXTURES + '/' + name, 'utf8'))
const save = (name, value) => fs.writeFileSync(process.env.FIXTURES + '/' + name, JSON.stringify(value))
const option = (name) => args.includes(name) ? args[args.indexOf(name) + 1] : undefined
if (args[0] === 'issue' && args[1] === 'view') {
  const ticket = fixture('ticket-' + args[2] + '.json')
  if (args.includes('--jq')) console.log(ticket.labels.join('\\n'))
  else console.log(JSON.stringify({ title: ticket.title, body: ticket.body, labels: ticket.labels.map((name) => ({ name })) }))
} else if (args[0] === 'api' && args[1].includes('/pulls?head=') && args.includes('--jq')) {
  const branch = args[1].split('?head={owner}:')[1].split('&')[0]
  const found = Object.keys(fixture('pr-files.json')).indexOf(branch)
  if (found >= 0) console.log(found + 1)
} else if (args[0] === 'api' && args[1].split('?')[0].endsWith('/files')) {
  const number = Number(args[1].split('?')[0].split('/').at(-2))
  console.log(Object.values(fixture('pr-files.json'))[number - 1].join('\\n'))
} else if (args[0] === 'api' && args[1].split('?')[0].endsWith('/pulls')) {
  console.log(JSON.stringify([{ number: 70 }]))
} else if (args[0] === 'api' && args[1].split('?')[0].endsWith('/comments')) {
  console.log(JSON.stringify(fixture('discussion.json')))
} else if (args[0] === 'api' && args[1].split('?')[0].endsWith('/reviews')) {
  console.log(JSON.stringify(fixture('reviews.json')))
} else if (args[0] === 'api') {
  console.log(fixture('ticket-' + args[1].split('/').pop() + '.json').blockedBy)
} else if (args[1] === 'item-add') {
  console.log('ITEM_' + args[args.indexOf('--url') + 1].split('/').pop())
} else if (args[0] === 'pr' && args[1] === 'checks') {
  const buckets = fixture('checks.json')
  if (buckets === null) { console.error('no pull requests found for branch'); process.exit(1) }
  console.log(JSON.stringify(buckets.map((bucket) => ({ bucket }))))
} else if (args[0] === 'issue' && args[1] === 'edit') {
  const name = 'ticket-' + args[2] + '.json'
  const ticket = fixture(name)
  const labels = ticket.labels.filter((label) => label !== option('--remove-label'))
  save(name, { ...ticket, body: option('--body') ?? ticket.body, labels: option('--add-label') ? [...labels, option('--add-label')] : labels })
} else if (args[0] === 'pr' && args[1] === 'list') {
  const pr = fixture('pr.json')
  console.log(JSON.stringify(pr ? [{ body: '', ...pr, isCrossRepository: false }] : []))
} else if (args[0] === 'pr' && args[1] === 'edit') {
  save('pr.json', { ...fixture('pr.json'), body: option('--body') })
} else if (args[0] === 'pr' && args[1] === 'comment') {
  if (process.env.COMMENT_FAILS) { console.error('HTTP 502'); process.exit(1) }
  const discussion = fixture('discussion.json')
  const id = 900 + discussion.length
  save('discussion.json', [...discussion, { id, html_url: 'https://example.test/comment-' + id, body: option('--body'), created_at: new Date().toISOString(), user: { login: 'ElDav1d' } }])
  console.log('https://github.com/ElDav1d/backline/pull/' + args[2] + '#issuecomment-123')
} else if (args[0] === 'pr' && args[1] === 'view') {
  const pr = fixture('pr.json')
  if (pr === null) { console.error('no pull requests found for branch'); process.exit(1) }
  console.log(JSON.stringify(pr))
}`
const DOCKER = `const fs = require('node:fs')
fs.appendFileSync(process.env.DOCKER_CALLS, JSON.stringify(process.argv.slice(2)) + '\\n')
const databases = process.env.FIXTURES + '/databases'
if (process.argv.at(-1).startsWith('select') && fs.existsSync(databases)) console.log(fs.readFileSync(databases, 'utf8'))`
const CAFFEINATE = `require('node:fs').appendFileSync(process.env.CAFFEINATE_CALLS, JSON.stringify(process.argv.slice(2)) + '\\n')
require('node:child_process').spawnSync(process.argv[3], process.argv.slice(4), { stdio: 'inherit' })`
const CLAUDE = `const fs = require('node:fs')
const { BACKLINE_BACKGROUND, BACKLINE_GUARDS, DATABASE_URL, PATH } = process.env
const { execFileSync } = require('node:child_process')
const args = process.argv.slice(2)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
const plugin = args.includes('--plugin-dir') && args[args.indexOf('--plugin-dir') + 1]
const scripted = process.env.FIXTURES + '/script.json'
const inChain = fs.existsSync(scripted)
fs.appendFileSync(process.env.CLAUDE_CALLS, JSON.stringify({ args, cwd: process.cwd(), env: { BACKLINE_BACKGROUND, BACKLINE_GUARDS, DATABASE_URL, PATH }, ...(inChain && { head: git('rev-parse', 'HEAD'), branch: git('branch', '--show-current'), skills: plugin ? fs.readdirSync(plugin + '/skills') : [] }) }) + '\\n')
const projects = process.env.CLAUDE_CONFIG_DIR + '/projects/some-project'
fs.mkdirSync(projects, { recursive: true })
const resumed = process.argv.includes('--resume')
const id = !inChain ? '${SESSION_ID}' : resumed ? args[args.indexOf('--resume') + 1] : args[args.indexOf('--session-id') + 1]
const transcript = projects + '/' + id + '.jsonl'
if (resumed) fs.appendFileSync(transcript, JSON.stringify({ type: 'attachment', attachment: { type: 'hook_blocking_error', hookName: 'Stop' } }) + '\\n')
else fs.writeFileSync(transcript, [
  { type: 'user', message: { role: 'user', content: 'hola' } },
  { type: 'assistant', message: { id: 'm1', usage: { input_tokens: 5, cache_creation_input_tokens: 95, cache_read_input_tokens: 0 }, content: [{ type: 'thinking' }] } },
  { type: 'assistant', message: { id: 'm1', content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'cat .env' } }] } },
  { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: true, content: 'PreToolUse:Bash hook error: [node \\"$CLAUDE_PROJECT_DIR/.claude/hooks/pre-tool-use.ts\\"]: Un agente no lee ni escribe secretos: ese fichero \`.env\` no se toca.' }] } },
  { type: 'attachment', attachment: { type: 'hook_success', hookName: 'PostToolUse:Edit' } },
  { type: 'assistant', message: { id: 'm2', usage: { input_tokens: 10, cache_creation_input_tokens: 90, cache_read_input_tokens: 400, output_tokens: 7 }, content: plugin ? [{ type: 'tool_use', id: 't2', name: 'Skill', input: { skill: 'experts:ui' } }] : [{ type: 'text', text: 'listo' }] } },
  { type: 'assistant', isSidechain: true, message: { id: 'm2', usage: { input_tokens: 9000 }, content: [] } },
  { type: 'attachment', attachment: { type: 'hook_cancelled', hookName: 'Stop', hookEvent: 'Stop', timedOut: true } },
  { type: 'attachment', attachment: { type: 'hook_blocking_error', hookName: 'Stop', hookEvent: 'Stop', toolUseID: 'not-a-tool', blockingError: { blockingError: 'No puedes terminar todavía (intento 2 de 3).\\n\\n\\\`pnpm check:api\\\` falla:\\n\\n...' } } },
].map((entry) => JSON.stringify(entry)).join('\\n') + '\\n')
if (resumed && process.env.ROUND_RED) fs.writeFileSync(process.env.FIXTURES + '/checks.json', JSON.stringify(['fail']))
if (process.env.HAND_OVER) {
  const file = process.env.FIXTURES + '/ticket-' + process.env.HAND_OVER + '.json'
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), labels: ['agent-stuck'] }))
}
let answer
if (inChain) {
  const script = JSON.parse(fs.readFileSync(scripted, 'utf8'))
  const schema = args.includes('--json-schema') ? args[args.indexOf('--json-schema') + 1] : ''
  const phase = schema.includes('contradiction') ? 'decide' : schema.includes('untested') ? 'verify' : schema.includes('before_merging') ? 'close' : 'build'
  const next = resumed ? 'pr' : (script[phase] ?? []).shift()
  fs.writeFileSync(scripted, JSON.stringify(script))
  if (next === 'cut') { process.kill(process.ppid, 'SIGKILL'); process.exit(1) }
  if (phase !== 'build') answer = next
  const fixtures = process.env.FIXTURES
  if (phase === 'build' && (next === 'pr' || next === 'cut with its PR open')) {
    git('commit', '--quiet', '--allow-empty', '-m', 'work')
    git('push', '--quiet', 'origin', 'HEAD')
    const pr = JSON.parse(fs.readFileSync(fixtures + '/pr.json', 'utf8')) ?? JSON.parse(fs.readFileSync(fixtures + '/opened.json', 'utf8'))
    fs.writeFileSync(fixtures + '/pr.json', JSON.stringify({ ...pr, headRefOid: git('rev-parse', 'HEAD') }))
  }
  if (next === 'cut with its PR open') { process.kill(process.ppid, 'SIGKILL'); process.exit(1) }
  if (next === 'stuck') {
    const file = fixtures + '/ticket-7.json'
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), labels: ['agent-stuck'] }))
  }
}
console.log(JSON.stringify({ type: 'result', ...(answer && { structured_output: answer }), ...(process.env.BUDGET_REACHED && { subtype: 'error_max_budget_usd', is_error: true }), session_id: id, duration_ms: 1234, total_cost_usd: resumed ? 0.75 : 0.5 }))`

// The reviews of the PR when the cloud has left the external one, with this
// report and signed below its mark as the cloud signs, or none.
export const CLOUD_REVIEW = 55
function cloudReviews(review: Review | null): object[] {
  if (!review) return []
  const body = `${comment(review, mark(count(review), order(review)))}\n---\n_Generated by [Claude Code](https://claude.ai/code)_`
  return [
    {
      id: CLOUD_REVIEW,
      body,
      submitted_at: '2026-12-09T11:00:00Z',
      user: { login: 'ElDav1d' },
    },
  ]
}

// The description the agent of a chain opens its PR with.
export const PR_BODY = `Closes #7\n\n- [x] Se crea\n- [ ] David ha lanzado \`/verify\``

export const READY: Partial<Ticket> = {
  title: 'Hoja: crear una hoja',
  body: '## Criterios de aceptación\n\n- [ ] Se crea\n\n## Notas\n\n- **Modelo de partida:** El más capaz\n',
  labels: ['ready-for-agent'],
  blockedBy: 0,
}

function alive(pid: number | undefined): boolean {
  if (pid === undefined) return false
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

// The launcher's settings, as `scripts/agents/config.json` has them unless a
// test changes some.
const CONFIG = JSON.parse(
  readFileSync(join(SCRIPTS, 'config.json'), 'utf8'),
) as Record<string, unknown>

export function repository(
  variables: Record<string, string> = {},
  settings: Record<string, unknown> = {},
): Repository {
  const root = workingCopy()
  const base = dirname(root)
  const fixtures = join(base, 'fixtures')
  const calls = (name: string) => join(base, name)
  executable(root, '../bin/gh', GH)
  executable(root, '../bin/docker', DOCKER)
  executable(root, '../bin/claude', CLAUDE)
  executable(root, '../bin/caffeinate', CAFFEINATE)
  write(fixtures, 'checks.json', JSON.stringify(['pass']))
  write(fixtures, 'pr.json', JSON.stringify(REVIEWED))
  write(fixtures, 'reviews.json', JSON.stringify(cloudReviews(NOTHING_FOUND)))
  write(fixtures, 'discussion.json', '[]')
  write(fixtures, 'pr-files.json', '{}')
  write(base, 'config.json', JSON.stringify({ ...CONFIG, ...settings }))
  const env = {
    ...environment(),
    PATH: `${join(base, 'bin')}:${process.env.PATH}`,
    FIXTURES: fixtures,
    GH_CALLS: calls('gh-calls'),
    DOCKER_CALLS: calls('docker-calls'),
    CLAUDE_CALLS: calls('claude-calls'),
    CAFFEINATE_CALLS: calls('caffeinate-calls'),
    BACKLINE_AGENTS_CONFIG: join(base, 'config.json'),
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
    env,
    ticket: (number, ticket) =>
      write(
        fixtures,
        `ticket-${number}.json`,
        JSON.stringify({ ...READY, ...ticket }),
      ),
    checks: (buckets) =>
      write(fixtures, 'checks.json', JSON.stringify(buckets)),
    pullRequest: (pr) =>
      write(fixtures, 'pr.json', JSON.stringify(pr && { ...REVIEWED, ...pr })),
    review: (review) =>
      write(fixtures, 'reviews.json', JSON.stringify(cloudReviews(review))),
    discussion: (comments) =>
      write(
        fixtures,
        'discussion.json',
        JSON.stringify(
          comments.map(({ login, body }) => ({
            body,
            created_at: '2026-12-09T12:00:00Z',
            user: { login },
          })),
        ),
      ),
    launch: (...args) => command('launch.ts', args),
    resume: (...args) => command('resume.ts', args),
    script(script) {
      write(fixtures, 'script.json', JSON.stringify(script))
      write(fixtures, 'pr.json', 'null')
      write(
        fixtures,
        'opened.json',
        JSON.stringify({ ...REVIEWED, body: PR_BODY }),
      )
    },
    phases: (...args) => command('phases.ts', args),
    chained(number) {
      const base = join(runsDirectory, `${number}-phases`)
      const pid = Number(readFileSync(`${base}.pid`, 'utf8'))
      const until = Date.now() + RUN_WAIT_MS
      while (Date.now() < until) {
        if (!alive(pid)) return readFileSync(`${base}.log`, 'utf8')
        sleep(50)
      }
      throw new Error(`La cadena del #${number} no ha terminado.`)
    },
    ticketNow: (number) => json(join(fixtures, `ticket-${number}.json`))[0],
    prNow: () => json(join(fixtures, 'pr.json'))[0],
    databases: (names) => write(fixtures, 'databases', names.join('\n')),
    caffeinateCalls: () => json(calls('caffeinate-calls')) as string[][],
    relaunch(number) {
      const launched = runs().find((run) => run.ticket === number && !run.round)
      if (!launched) throw new Error(`El #${number} no se ha lanzado.`)
      const startedAt = new Date().toISOString()
      const file = join(
        runsDirectory,
        `${number}-${startedAt.replace(/[:.]/g, '-')}.json`,
      )
      const { title, kind, model, effort, branch, worktree } = launched
      writeRun(file, {
        ticket: number,
        title,
        kind,
        model,
        effort,
        branch,
        worktree,
        startedAt,
      })
      node('run.ts', [file, 'Corrige la PR existente.'])
    },
    summary: () => node('summary.ts', []).stdout,
    guides: () => node('guides.ts', []).stdout,
    prFiles: (byBranch) =>
      write(fixtures, 'pr-files.json', JSON.stringify(byBranch)),
    cloudPrompt: (...args) => command('cloud-prompt.ts', args),
    sessions: () => json(calls('claude-calls')) as Session[],
    ghCalls: () => json(calls('gh-calls')) as string[][],
    comments: () =>
      (json(calls('gh-calls')) as string[][])
        .filter(([command, action]) => command === 'pr' && action === 'comment')
        .map((call) => call[call.indexOf('--body') + 1] ?? ''),
    columns: () =>
      (json(calls('gh-calls')) as string[][])
        .filter((call) => call[1] === 'item-edit')
        .map((call) => call.at(-1) ?? ''),
    dockerCalls: () => json(calls('docker-calls')) as string[][],
    runs,
    finished(number, round) {
      const until = Date.now() + RUN_WAIT_MS
      while (Date.now() < until) {
        const run = runs().find(
          (run) => run.ticket === number && run.round === round,
        )
        if (run?.returned !== undefined) return run
        sleep(100)
      }
      throw new Error(`La ejecución del #${number} no ha terminado.`)
    },
    settled(number, round) {
      const run = this.finished(number, round)
      const until = Date.now() + RUN_WAIT_MS
      while (Date.now() < until) {
        if (!alive(run.pid)) return run
        sleep(100)
      }
      throw new Error(`El proceso de la ejecución del #${number} sigue vivo.`)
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
