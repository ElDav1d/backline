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
const TO_FIX: Review = {
  report: 'Arregla la línea 3.',
  findings: [finding('hay que arreglarlo'), finding('detalle')],
}

// Stand-ins for gh and claude. gh answers the REST paths the cloud uses from
// the fixtures and writes down every call; a POST answers an id. claude writes
// down how it was called, what the review found in its folder and the branch
// it ran on. The review answers what the test gives it; with FIX_PUSHES, the
// round of fixes moves the PR to another commit.
const GH = `const fs = require('node:fs')
const args = process.argv.slice(2)
fs.appendFileSync(process.env.GH_CALLS, JSON.stringify(args) + '\\n')
const fixture = (name) => fs.readFileSync(process.env.FIXTURES + '/' + name, 'utf8')
const path = args[1].split('?')[0]
if (args.includes('-f')) console.log(JSON.stringify({ id: 99 }))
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
  guards: process.env.BACKLINE_GUARDS,
  branch: execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim(),
  fetchedPr: read('.review/pr.md'),
  fetchedTicket: read('.review/ticket.md'),
}) + '\\n')
if (!reviewing && process.env.FIX_PUSHES) {
  const file = process.env.FIXTURES + '/pr.json'
  const pr = JSON.parse(fs.readFileSync(file, 'utf8'))
  fs.writeFileSync(file, JSON.stringify({ ...pr, head: { ...pr.head, sha: 'pushed' } }))
}
const review = JSON.parse(fs.readFileSync(process.env.FIXTURES + '/review.json', 'utf8'))
console.log(JSON.stringify({ type: 'result', ...(reviewing && review && { structured_output: review }) }))`

interface Call {
  args: string[]
  cwd: string
  background?: string
  guards?: string
  branch: string
  fetchedPr: string | null
  fetchedTicket: string | null
}

function setup(
  fixtures: {
    pr?: object
    reviews?: object[]
    checks?: string[]
    review?: Review | null
    ticket?: object
  },
  variables: Record<string, string> = {},
) {
  const root = workingCopy()
  git(root, 'push', '--quiet', 'origin', BRANCH)
  const head = git(root, 'rev-parse', BRANCH)
  git(root, 'switch', '--quiet', '--detach', 'origin/main')
  const base = dirname(root)
  const files = join(base, 'fixtures')
  executable(root, '../bin/gh', GH)
  executable(root, '../bin/claude', CLAUDE)
  const pr = {
    number: 70,
    state: 'open',
    title: 'feat: crear una hoja',
    body: 'Closes #7',
    head: { ref: BRANCH, sha: head, repo: { full_name: 'ElDav1d/backline' } },
    base: { ref: 'main' },
    ...fixtures.pr,
  }
  write(files, 'pr.json', JSON.stringify(pr))
  write(files, 'reviews.json', JSON.stringify(fixtures.reviews ?? []))
  write(
    files,
    'checks.json',
    JSON.stringify({
      check_runs: (fixtures.checks ?? ['success', 'success']).map(
        (conclusion, at) => ({
          name: at === 0 ? 'ci' : `check-${at}`,
          status: 'completed',
          conclusion,
        }),
      ),
    }),
  )
  write(
    files,
    'ticket.json',
    JSON.stringify({
      title: READY.title,
      body: READY.body,
      ...fixtures.ticket,
    }),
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
    JSON.stringify({
      maxSessions: 2,
      pollSeconds: 0,
      reviewMinutes: 1,
      fixMinutes: 1,
    }),
  )
  const env = {
    ...environment(),
    PATH: `${join(base, 'bin')}:${process.env.PATH}`,
    FIXTURES: files,
    GH_CALLS: join(base, 'gh-calls'),
    CLAUDE_CALLS: join(base, 'claude-calls'),
    BACKLINE_AGENTS_CONFIG: join(base, 'config.json'),
    ...variables,
  }
  const json = (file: string) => readLines(file).map((line) => JSON.parse(line))
  const calls = () => json(join(base, 'gh-calls')) as string[][]
  const sessions = () => json(join(base, 'claude-calls')) as Call[]
  return {
    root,
    head,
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
    reviews: () =>
      sessions().filter((session) => session.args.includes('--json-schema')),
    fixes: () =>
      sessions().filter((session) => !session.args.includes('--json-schema')),
    posted: () => calls().filter((call) => call.includes('POST')),
    comments: () =>
      calls()
        .filter((call) => call[1]?.endsWith('/comments'))
        .map((call) => field(call, 'body') ?? ''),
  }
}

const field = (call: string[], name: string) =>
  call.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1)

const promptOf = (session: Call | undefined) =>
  session?.args[session.args.indexOf('-p') + 1] ?? ''

describe('the external review in the cloud', () => {
  it('reviews a green PR from what was read beforehand, without gh', () => {
    const cloud = setup({})
    const result = cloud.run('70')
    assert.equal(result.status, 0, result.output)
    const [session] = cloud.reviews()
    assert.equal(cloud.reviews().length, 1)
    assert.match(
      session?.fetchedPr ?? '',
      /# feat: crear una hoja\n\nCloses #7/,
    )
    assert.match(session?.fetchedTicket ?? '', /Hoja: crear una hoja/)
    const prompt = promptOf(session)
    assert.match(prompt, /\.review\/pr\.md/)
    assert.match(prompt, /git diff origin\/main\.\.\.origin\/ticket\/7-example/)
    assert.ok(!session?.args.some((arg) => arg.startsWith('Bash(gh')))
  })

  it('leaves the report as a review marked at its end, on the commit it reviewed', () => {
    const cloud = setup({ review: TO_FIX })
    cloud.run('70')
    const [post] = cloud.posted()
    assert.equal(cloud.posted().length, 1)
    assert.equal(post?.[1], 'repos/ElDav1d/backline/pulls/70/reviews')
    assert.equal(field(post ?? [], 'event'), 'COMMENT')
    assert.equal(field(post ?? [], 'commit_id'), cloud.head)
    const body = field(post ?? [], 'body') ?? ''
    assert.match(body, /## Revisión externa/)
    assert.match(body, /Arregla la línea 3\./)
    assert.ok(body.trimEnd().endsWith(MARK(0, 1, 1)))
  })

  it('marks a review without report as having nothing to fix', () => {
    const cloud = setup({ review: null })
    cloud.run('70')
    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /no ha dado informe/)
    assert.ok(body.includes(MARK(0, 0, 0)))
    assert.equal(cloud.fixes().length, 0)
  })

  it('does not review a PR whose CI is red', () => {
    const cloud = setup({ checks: ['success', 'failure'] })
    assert.equal(cloud.run('70').status, 0)
    assert.equal(cloud.reviews().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('waits for the check the rule of main asks for', () => {
    const cloud = setup({ checks: [] })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
    assert.match(cloud.comments()[0] ?? '', /No se sabe cómo acaba la CI/)
  })

  it('does not review a commit other than the one whose CI passed', () => {
    const cloud = setup({
      pr: {
        head: {
          ref: BRANCH,
          sha: 'older',
          repo: { full_name: 'ElDav1d/backline' },
        },
      },
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('does not review a PR that is not from a ticket branch', () => {
    const cloud = setup({
      pr: {
        head: {
          ref: 'docs/question-175',
          sha: 'x',
          repo: { full_name: 'ElDav1d/backline' },
        },
      },
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('does not review a PR from a fork, whatever its branch is called', () => {
    const cloud = setup({
      pr: {
        head: {
          ref: BRANCH,
          sha: 'x',
          repo: { full_name: 'someone/backline' },
        },
      },
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
  })

  it('does not review a PR twice', () => {
    const cloud = setup({
      reviews: [
        { body: `informe\n${MARK(0, 1, 0)}\n`, user: { login: 'ElDav1d' } },
      ],
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
    assert.equal(cloud.posted().length, 0)
  })

  it('reviews a PR where only someone else left a marked review', () => {
    const cloud = setup({
      reviews: [
        { body: `informe\n${MARK(0, 1, 0)}\n`, user: { login: 'stranger' } },
      ],
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 1)
  })

  it('refuses a call without a PR number', () => {
    const cloud = setup({})
    assert.equal(cloud.run().status, 1)
    assert.equal(cloud.run('review', '70').status, 1)
  })
})

describe('the round of fixes in the cloud', () => {
  it('fixes what the review asks, on the PR branch, as a background agent', () => {
    const cloud = setup({ review: TO_FIX }, { FIX_PUSHES: '1' })
    const result = cloud.run('70')
    assert.equal(result.status, 0, result.output)
    const [session] = cloud.fixes()
    assert.equal(cloud.fixes().length, 1)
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
    const prompt = promptOf(session)
    assert.match(prompt, /Arregla la línea 3\./)
    assert.ok(!prompt.includes('backline:external-review'))
    assert.match(prompt, /pnpm install/)
    assert.match(prompt, /empuja a la misma rama/)
    assert.equal(cloud.comments().length, 0)
  })

  it('never gives the fix the grant to write the guard configuration', () => {
    const cloud = setup(
      { review: TO_FIX, ticket: { title: 'Entorno: algo' } },
      { FIX_PUSHES: '1' },
    )
    cloud.run('70')
    assert.equal(cloud.fixes().length, 1)
    assert.equal(cloud.fixes()[0]?.guards, undefined)
  })

  it('says so in the PR when the round pushes nothing', () => {
    const cloud = setup({ review: TO_FIX })
    cloud.run('70')
    assert.equal(cloud.fixes().length, 1)
    assert.match(cloud.comments()[0] ?? '', /no ha empujado nada/)
  })

  it('does nothing when the review leaves only details', () => {
    const cloud = setup({
      review: { report: 'Bien.', findings: [finding('detalle')] },
    })
    cloud.run('70')
    assert.equal(cloud.posted().length, 1)
    assert.equal(cloud.fixes().length, 0)
  })
})
