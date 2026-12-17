// The external review in the cloud (questions 174 to 177 of the plan). A
// cloud task runs it from a copy of `main` when a PR of a ticket is opened,
// with the PR's number:
//
//   node scripts/agents/cloud.ts <pr>
//
// It waits for the CI, reviews and leaves the report as a review of the PR,
// marked with what it found. It only reads and comments: whoever wrote the PR
// fixes what it asks. In the cloud gh only reaches GitHub's REST API, so
// everything here goes through `gh api`, and the board is out of reach.

import { spawnSync } from 'node:child_process'
import { BOARD } from '../../.claude/hooks/lib/board.ts'
import { comment, count, review, type Findings } from './lib/review.ts'
import { config } from './lib/session.ts'
import { sleep } from './lib/sleep.ts'

interface PullRequest {
  number: number
  state: string
  title: string
  body: string | null
  head: { ref: string; sha: string; repo: { full_name: string } | null }
  base: { ref: string }
}

interface Issue {
  title: string
  body: string | null
}

interface Review {
  body: string
  user: { login: string } | null
}

interface CheckRun {
  name: string
  status: string
  conclusion: string | null
}

const REPOSITORY = `${BOARD.owner}/${BOARD.repository}`
const CI_POLLS = 120
const PASSED = ['success', 'skipped', 'neutral']
// The check the rule of `main` asks for. The others may not exist yet when
// the first ones end, so the CI is not over until this one is.
const REQUIRED_CHECK = 'ci'
// How often the review starts again when the PR moves while it waits.
const ATTEMPTS = 3

// What marks the review as the external one, with what it found, at the end
// of the report. GitHub does not show it. It is not the last line: a session
// in the cloud signs what it publishes below it.
const MARK = 'backline:external-review'
const MARKED = new RegExp(
  `<!-- ${MARK} blocking=(\\d+) must-fix=(\\d+) details=(\\d+) -->`,
)

function mark({ blocking, mustFix, details }: Findings): string {
  return `\n<!-- ${MARK} blocking=${blocking} must-fix=${mustFix} details=${details} -->\n`
}

function say(text: string): void {
  process.stdout.write(`${text}\n`)
}

function api<T>(path: string, ...options: string[]): T | null {
  const answer = spawnSync('gh', ['api', path, ...options], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  process.stderr.write(answer.stderr ?? '')
  if (answer.status !== 0) return null
  try {
    return JSON.parse(answer.stdout) as T
  } catch {
    return null
  }
}

function commentOn(pr: number, text: string): void {
  api(`repos/${REPOSITORY}/issues/${pr}/comments`, '-f', `body=${text}`)
}

function git(...args: string[]): { ok: boolean; stdout: string } {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  process.stderr.write(result.stderr ?? '')
  return { ok: result.status === 0, stdout: (result.stdout ?? '').trim() }
}

// The PR and its ticket, when it is one this flow looks after: open, against
// `main`, from a ticket's branch of this same repository. Not a fork's, whose
// branch anyone can name.
function ticketPullRequest(
  number: number,
): { pr: PullRequest; ticket: number } | null {
  const pr = api<PullRequest>(`repos/${REPOSITORY}/pulls/${number}`)
  if (!pr) return null
  const ticket = Number(pr.head.ref.match(/^ticket\/(\d+)-/)?.[1])
  const ours =
    pr.state === 'open' &&
    pr.base.ref === 'main' &&
    pr.head.repo?.full_name === REPOSITORY &&
    ticket > 0
  return ours ? { pr, ticket } : null
}

// Whether the PR already has its external review: a marked one from David's
// account. Anyone can review a PR of a public repository.
function reviewed(pr: number): boolean {
  const reviews =
    api<Review[]>(`repos/${REPOSITORY}/pulls/${pr}/reviews?per_page=100`) ?? []
  return reviews.some(
    (earlier) =>
      earlier.user?.login === BOARD.owner && MARKED.test(earlier.body),
  )
}

// Whether the checks of the commit pass, waiting while they run: «unknown»
// when they do not end in time or gh does not answer.
function ciPassed(sha: string): boolean | 'unknown' {
  for (let poll = 0; poll < CI_POLLS; poll++) {
    const runs = api<{ check_runs: CheckRun[] }>(
      `repos/${REPOSITORY}/commits/${sha}/check-runs?per_page=100`,
    )?.check_runs
    if (
      runs?.some((run) => run.name === REQUIRED_CHECK) &&
      runs.every((run) => run.status === 'completed')
    )
      return runs.every((run) => PASSED.includes(run.conclusion ?? ''))
    sleep(config().pollSeconds * 1000)
  }
  return 'unknown'
}

// Brings `main` and the branch, which the review reads as `origin/…`, with
// all their history: `git diff main...branch` needs the commit they share.
// Gives the commit the branch is at.
function fetch(branch: string): string | null {
  const shallow = git('rev-parse', '--is-shallow-repository').stdout === 'true'
  const fetched = git(
    'fetch',
    '--quiet',
    ...(shallow ? ['--unshallow'] : []),
    'origin',
    '+refs/heads/main:refs/remotes/origin/main',
    `+refs/heads/${branch}:refs/remotes/origin/${branch}`,
  )
  return fetched.ok ? git('rev-parse', `origin/${branch}`).stdout : null
}

// Reviews the commit whose CI passed. If the PR moves while the review waits
// for the CI, it waits for the new commit's.
function reviewPullRequest(number: number): void {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const found = ticketPullRequest(number)
    if (!found) {
      say(
        `La PR #${number} no es de una rama de ticket abierta contra main: no se revisa.`,
      )
      return
    }
    const { pr, ticket } = found
    if (reviewed(number)) {
      say(
        `La PR #${number} ya tiene su revisión externa: no se revisa otra vez.`,
      )
      return
    }
    const ci = ciPassed(pr.head.sha)
    if (ci === false) {
      say(`La CI de la PR #${number} está en rojo: pasa a David sin revisión.`)
      return
    }
    if (ci === 'unknown') {
      commentOn(
        number,
        'No se sabe cómo acaba la CI de esta PR: no terminó a tiempo o `gh` no respondió. La PR pasa a David sin la revisión externa.',
      )
      say(`No se sabe cómo acaba la CI de la PR #${number}: no se revisa.`)
      return
    }
    const issue = api<Issue>(`repos/${REPOSITORY}/issues/${ticket}`)
    const head = fetch(pr.head.ref)
    if (!issue || !head) {
      say(
        `No se ha podido leer la rama o el ticket de la PR #${number}: no se revisa.`,
      )
      return
    }
    if (head !== pr.head.sha) continue
    const report = review(
      {
        ticket,
        title: issue.title,
        branch: pr.head.ref,
        worktree: process.cwd(),
      },
      number,
      { pr, ticket: issue },
    )
    const findings = report
      ? count(report)
      : { blocking: 0, mustFix: 0, details: 0 }
    const body = comment(report, mark(findings))
    const posted = api<{ id: number }>(
      `repos/${REPOSITORY}/pulls/${number}/reviews`,
      '-X',
      'POST',
      '-f',
      'event=COMMENT',
      '-f',
      `commit_id=${pr.head.sha}`,
      '-f',
      `body=${body}`,
    )
    if (!posted) {
      process.stderr.write(
        `GitHub no ha aceptado la review. El informe:\n${body}\n`,
      )
      process.exit(1)
    }
    say(`Review ${posted.id} publicada en la PR #${number}.`)
    return
  }
  say(
    `La PR #${number} ha cambiado ${ATTEMPTS} veces mientras se esperaba a su CI: no se revisa.`,
  )
}

const number = Number(process.argv[2])
if (!Number.isInteger(number) || number <= 0) {
  process.stderr.write('Uso: node scripts/agents/cloud.ts <número de la PR>\n')
  process.exit(1)
}
reviewPullRequest(number)
