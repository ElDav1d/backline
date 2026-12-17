import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import {
  environment,
  executable,
  git,
  readLines,
  workingCopy,
  write,
} from '../../../.claude/hooks/test/helpers.ts'
import { finding, NOTHING_FOUND, READY, type Review } from './helpers.ts'

const CLOUD = join(import.meta.dirname, '../cloud.ts')
const BRANCH = 'ticket/7-example'
const MARK = (blocking: number, mustFix: number, details: number) =>
  `<!-- backline:external-review blocking=${blocking} must-fix=${mustFix} details=${details} -->`

// Stand-ins for gh and claude. gh answers the REST paths the cloud uses from
// the fixtures and writes down every call; a POST answers an id. claude writes
// down how it was called, what the review found in its folder and the branch
// it ran on, and the review answers what the test gives it.
const GH = `const fs = require('node:fs')
const args = process.argv.slice(2)
fs.appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
const fixture = (name) => fs.readFileSync(process.env.FIXTURES + '/' + name, 'utf8')
const path = args[1].split('?')[0]
if (args.includes('POST') || args.includes('-f')) console.log(JSON.stringify({ id: 99 }))
else if (/\\/pulls\\/\\d+$/.test(path)) console.log(fixture('pr.json'))
else if (/\\/reviews$/.test(path)) console.log(fixture('reviews.json'))
else if (/\\/check-runs$/.test(path)) console.log(fixture('checks.json'))
else if (/\\/issues\\/\\d+$/.test(path)) console.log(fixture('ticket.json'))`
const CLAUDE = `const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
const reviewing = process.argv.includes('--json-schema')
const read = (file) => { try { return fs.readFileSync(file, 'utf8') } catch { return null } }
fs.appendFileSync(process.env.CLAUDE_CALLS, JSON.stringify({
  args: process.argv.slice(2),
  cwd: process.cwd(),
  background: process.env.BACKLINE_BACKGROUND,
  branch: execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim(),
  fetchedPr: read('.review/pr.md'),
  fetchedTicket: read('.review/ticket.md'),
}) + '\\n')
const review = JSON.parse(fs.readFileSync(process.env.FIXTURES + '/review.json', 'utf8'))
console.log(JSON.stringify({ type: 'result', ...(reviewing && review && { structured_output: review }) }))`

interface Call {
  args: string[]
  cwd: string
  background?: string
  branch: string
  fetchedPr: string | null
  fetchedTicket: string | null
}

const HEAD = 'abc123'
const PR = {
  number: 70,
  state: 'open',
  title: 'feat: crear una hoja',
  body: 'Closes #7',
  head: { ref: BRANCH, sha: HEAD, repo: { full_name: 'ElDav1d/backline' } },
  base: { ref: 'main' },
}

function external(body: string, extra: object = {}) {
  return {
    id: 5,
    body,
    user: { login: 'ElDav1d' },
    commit_id: HEAD,
    submitted_at: '2026-12-17T10:00:00Z',
    ...extra,
  }
}

function setup(fixtures: {
  pr?: object
  reviews?: object[]
  checks?: string[]
  review?: Review | null
}) {
  const root = workingCopy()
  git(root, 'push', '--quiet', 'origin', BRANCH)
  git(root, 'switch', '--quiet', '--detach', 'origin/main')
  const base = dirname(root)
  const files = join(base, 'fixtures')
  executable(root, '../bin/gh', GH)
  executable(root, '../bin/claude', CLAUDE)
  write(files, 'pr.json', JSON.stringify({ ...PR, ...fixtures.pr }))
  write(files, 'reviews.json', JSON.stringify(fixtures.reviews ?? []))
  write(
    files,
    'checks.json',
    JSON.stringify({
      check_runs: (fixtures.checks ?? ['success']).map((conclusion) => ({
        status: 'completed',
        conclusion,
      })),
    }),
  )
  write(
    files,
    'ticket.json',
    JSON.stringify({ title: READY.title, body: READY.body }),
  )
  write(
    files,
    'review.json',
    JSON.stringify(
      fixtures.review === undefined ? NOTHING_FOUND : fixtures.review,
    ),
  )
  write(
    base,
    'config.json',
    JSON.stringify({ maxSessions: 2, pollSeconds: 0, reviewMinutes: 1 }),
  )
  const env = {
    ...environment(),
    PATH: `${join(base, 'bin')}:${process.env.PATH}`,
    FIXTURES: files,
    GH_CALLS: join(base, 'gh-calls'),
    CLAUDE_CALLS: join(base, 'claude-calls'),
    BACKLINE_AGENTS_CONFIG: join(base, 'config.json'),
  }
  const json = (file: string) => readLines(file).map((line) => JSON.parse(line))
  return {
    root,
    run: (...args: string[]) => {
      const result = spawnSync(process.execPath, [CLOUD, ...args], {
        cwd: root,
        env,
        encoding: 'utf8',
      })
      return {
        status: result.status,
        output: `${result.stdout}${result.stderr}`,
      }
    },
    sessions: () => json(join(base, 'claude-calls')) as Call[],
    posted: () =>
      (json(join(base, 'gh-calls')) as string[][]).filter((call) =>
        call.includes('POST'),
      ),
    comments: () =>
      (json(join(base, 'gh-calls')) as string[][]).filter((call) =>
        call[1]?.endsWith('/comments'),
      ),
  }
}

const field = (call: string[], name: string) =>
  call.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1)

describe('the external review in the cloud', () => {
  it('reviews a green PR from what was read beforehand, without gh', () => {
    const cloud = setup({
      review: {
        report: 'Falta algo.',
        findings: [finding('hay que arreglarlo'), finding('detalle')],
      },
    })
    const result = cloud.run('review', '70')
    assert.equal(result.status, 0, result.output)
    const [session] = cloud.sessions()
    assert.equal(cloud.sessions().length, 1)
    assert.match(
      session?.fetchedPr ?? '',
      /# feat: crear una hoja\n\nCloses #7/,
    )
    assert.match(session?.fetchedTicket ?? '', /Hoja: crear una hoja/)
    const prompt = session?.args[session.args.indexOf('-p') + 1] ?? ''
    assert.match(prompt, /\.review\/pr\.md/)
    assert.match(prompt, /git diff origin\/main\.\.\.origin\/ticket\/7-example/)
    assert.ok(!session?.args.some((arg) => arg.startsWith('Bash(gh')))
  })

  it('leaves the report as a marked review on the commit it reviewed', () => {
    const cloud = setup({
      review: {
        report: 'Falta algo.',
        findings: [finding('hay que arreglarlo'), finding('detalle')],
      },
    })
    cloud.run('review', '70')
    const [post] = cloud.posted()
    assert.equal(cloud.posted().length, 1)
    assert.equal(post?.[1], 'repos/ElDav1d/backline/pulls/70/reviews')
    assert.equal(field(post ?? [], 'event'), 'COMMENT')
    assert.equal(field(post ?? [], 'commit_id'), HEAD)
    const body = field(post ?? [], 'body') ?? ''
    assert.match(body, /## Revisión externa/)
    assert.match(body, /Falta algo\./)
    assert.ok(body.includes(MARK(0, 1, 1)))
  })

  it('marks a review without report as having nothing to fix', () => {
    const cloud = setup({ review: null })
    cloud.run('review', '70')
    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /no ha dado informe/)
    assert.ok(body.includes(MARK(0, 0, 0)))
  })

  it('does not review a PR whose CI is red', () => {
    const cloud = setup({ checks: ['success', 'failure'] })
    assert.equal(cloud.run('review', '70').status, 0)
    assert.equal(cloud.sessions().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('does not review a PR that is not from a ticket branch', () => {
    const cloud = setup({
      pr: { head: { ...PR.head, ref: 'docs/question-175' } },
    })
    cloud.run('review', '70')
    assert.equal(cloud.sessions().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('does not review a PR from a fork, whatever its branch is called', () => {
    const cloud = setup({
      pr: { head: { ...PR.head, repo: { full_name: 'someone/backline' } } },
    })
    cloud.run('review', '70')
    assert.equal(cloud.sessions().length, 0)
  })

  it('does not review a PR twice', () => {
    const cloud = setup({ reviews: [external(`informe${MARK(0, 1, 0)}`)] })
    cloud.run('review', '70')
    assert.equal(cloud.sessions().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('refuses a call without an action and a PR number', () => {
    const cloud = setup({})
    assert.equal(cloud.run('review').status, 1)
    assert.equal(cloud.run('merge', '70').status, 1)
  })
})

describe('the round of fixes in the cloud', () => {
  it('fixes what the external review asks, on the PR branch, as a background agent', () => {
    const cloud = setup({
      reviews: [
        external(`## Revisión externa\n\nArregla la línea 3.${MARK(1, 0, 0)}`),
      ],
    })
    const result = cloud.run('fix', '70')
    assert.equal(result.status, 0, result.output)
    const [session] = cloud.sessions()
    assert.equal(cloud.sessions().length, 1)
    assert.equal(session?.branch, BRANCH)
    assert.notEqual(session?.cwd, cloud.root)
    assert.equal(session?.background, '1')
    const args = session?.args ?? []
    assert.equal(
      args[args.indexOf('--permission-mode') + 1],
      'bypassPermissions',
    )
    assert.equal(args[args.indexOf('--model') + 1], 'opus')
    assert.ok(args.includes('--strict-mcp-config'))
    const prompt = args[args.indexOf('-p') + 1] ?? ''
    assert.match(prompt, /Arregla la línea 3\./)
    assert.ok(!prompt.includes('backline:external-review'))
    assert.match(prompt, /pnpm install/)
    assert.match(prompt, /empuja a la misma rama/)
  })

  it('does nothing when the review leaves only details', () => {
    const cloud = setup({ reviews: [external(`informe${MARK(0, 0, 2)}`)] })
    cloud.run('fix', '70')
    assert.equal(cloud.sessions().length, 0)
  })

  it('does nothing for a marked review by anyone else', () => {
    const cloud = setup({
      reviews: [
        external(`informe${MARK(1, 0, 0)}`, { user: { login: 'stranger' } }),
      ],
    })
    cloud.run('fix', '70')
    assert.equal(cloud.sessions().length, 0)
  })

  it('does nothing when the last review is not the external one', () => {
    const cloud = setup({
      reviews: [
        external(`informe${MARK(1, 0, 0)}`),
        external('Yo lo veo bien.', {
          id: 6,
          submitted_at: '2026-12-17T11:00:00Z',
        }),
      ],
    })
    cloud.run('fix', '70')
    assert.equal(cloud.sessions().length, 0)
  })

  it('does not give a second round once the PR has changed', () => {
    const cloud = setup({
      reviews: [external(`informe${MARK(1, 0, 0)}`, { commit_id: 'older' })],
    })
    cloud.run('fix', '70')
    assert.equal(cloud.sessions().length, 0)
  })

  it('posts nothing to GitHub', () => {
    const cloud = setup({ reviews: [external(`informe${MARK(1, 0, 0)}`)] })
    cloud.run('fix', '70')
    assert.equal(cloud.posted().length, 0)
    assert.equal(cloud.comments().length, 0)
  })
})
