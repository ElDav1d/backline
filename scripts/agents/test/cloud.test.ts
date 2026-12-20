import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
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
const MARK = (blocking: number, mustFix: number, details: number, order = '') =>
  `<!-- backline:external-review blocking=${blocking} must-fix=${mustFix} details=${details} order=${order} -->`
const TO_FIX: Review = {
  report: 'Arregla la línea 3.',
  findings: [finding('hay que arreglarlo'), finding('detalle')],
}

// Stand-ins for gh and claude. gh answers the REST paths the cloud uses from
// the fixtures and writes down every call; a POST answers an id. claude writes
// down how it was called, with which variables, what the review found in its
// folder and the commit and branch of that folder. The review answers what
// the test gives it; with REVIEW_MS, it takes that long.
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
const reviewing = process.argv.includes('--json-schema')
const read = (file) => { try { return fs.readFileSync(file, 'utf8') } catch { return null } }
const git = (...args) => require('node:child_process').execFileSync('git', args, { encoding: 'utf8' }).trim()
fs.appendFileSync(process.env.CLAUDE_CALLS, JSON.stringify({
  args: process.argv.slice(2),
  cwd: process.cwd(),
  env: { BACKLINE_BACKGROUND: process.env.BACKLINE_BACKGROUND, BACKLINE_GUARDS: process.env.BACKLINE_GUARDS },
  head: git('rev-parse', 'HEAD'),
  branch: git('branch', '--show-current'),
  fetchedPr: read('.review/pr.md'),
  fetchedTicket: read('.review/ticket.md'),
}) + '\\n')
if (process.env.REVIEW_MS) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.REVIEW_MS))
const review = JSON.parse(fs.readFileSync(process.env.FIXTURES + '/review.json', 'utf8'))
console.log(JSON.stringify({ type: 'result', ...(reviewing && review && { structured_output: review }) }))`

interface Call {
  args: string[]
  cwd: string
  env: Record<string, string | undefined>
  head: string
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
  },
  variables: Record<string, string> = {},
  settings: Record<string, number> = {},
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
    JSON.stringify({
      maxSessions: 2,
      pollSeconds: 0,
      reviewMinutes: 1,
      budgetUsd: { opus: 10, sonnet: 3 },
      ...settings,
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
    sessions,
    reviews: () =>
      sessions().filter((session) => session.args.includes('--json-schema')),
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
    assert.ok(body.trimEnd().endsWith(MARK(0, 1, 1, 'md')))
  })

  it('numbers the findings in the comment as the mark orders them, so David can mark them', () => {
    const cloud = setup({ review: TO_FIX })
    cloud.run('70')
    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /`real 1 3`/)
    assert.match(
      body,
      /\n1\. hay que arreglarlo, apps\/api\/x\.py:1\n2\. detalle, apps\/api\/x\.py:1\n/,
    )
    assert.ok(body.includes(MARK(0, 1, 1, 'md')))
  })

  it('only reads and comments: it starts no session that fixes', () => {
    const cloud = setup({ review: TO_FIX })
    cloud.run('70')
    assert.equal(cloud.sessions().length, 1)
    assert.ok(cloud.sessions()[0]?.args.includes('--json-schema'))
    assert.equal(cloud.posted().length, 1)
  })

  it('marks a review without report as having nothing to fix', () => {
    const cloud = setup({ review: null })
    cloud.run('70')
    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /no ha dado informe/)
    assert.ok(body.includes(MARK(0, 0, 0)))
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

  it('knows a PR is reviewed when the cloud signs below the mark', () => {
    const cloud = setup({
      reviews: [
        {
          body: `informe\n${MARK(0, 1, 0)}\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_`,
          user: { login: 'ElDav1d' },
        },
      ],
    })
    cloud.run('70')
    assert.equal(cloud.reviews().length, 0)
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

function option(session: Call | undefined, name: string): string | undefined {
  const args = session?.args ?? []
  const index = args.indexOf(name)
  return index < 0 ? undefined : args[index + 1]
}

// The values of an option that takes several, up to the next option.
function values(session: Call | undefined, name: string): string[] {
  const args = session?.args ?? []
  const start = args.indexOf(name)
  if (start < 0) return []
  const rest = args.slice(start + 1)
  const end = rest.findIndex((arg) => arg.startsWith('--'))
  return end < 0 ? rest : rest.slice(0, end)
}

// A folder of skills with one expert, `tomas-ui`.
function expertFolder(): { skills: string; expert: string } {
  const skills = mkdtempSync(join(tmpdir(), 'skills-'))
  const expert = join(skills, 'tomas-ui')
  mkdirSync(expert)
  writeFileSync(join(expert, 'SKILL.md'), '---\nname: tomas-ui\n---\n')
  return { skills, expert }
}

describe('the review session', () => {
  it('is a new session with the most capable model, read only', () => {
    const cloud = setup({})
    cloud.run('70')

    const [review] = cloud.reviews()
    assert.equal(option(review, '--resume'), undefined)
    assert.equal(option(review, '--model'), 'opus')
    assert.equal(option(review, '--effort'), 'high')
    assert.equal(option(review, '--max-budget-usd'), '10')
    assert.equal(option(review, '--permission-mode'), 'dontAsk')
    assert.equal(option(review, '--setting-sources'), 'project')
    assert.equal(review?.args.includes('--strict-mcp-config'), true)
    assert.equal(option(review, '--tools'), 'Read,Grep,Glob,Bash')
    const allowed = values(review, '--allowedTools')
    for (const tool of ['Edit', 'Write', 'Bash', 'Bash(gh pr comment:*)'])
      assert.equal(allowed.includes(tool), false, tool)
  })

  it('loads no expert skill when BACKLINE_REVIEW_SKILLS does not name one', () => {
    const cloud = setup({})
    cloud.run('70')

    const [review] = cloud.reviews()
    assert.equal(option(review, '--plugin-dir'), undefined)
    assert.doesNotMatch(promptOf(review), /skills de expertos/)
  })

  it('lets the reviewer consult the expert skills that BACKLINE_REVIEW_SKILLS names, from a copy it removes at the end', () => {
    const { skills, expert } = expertFolder()
    const cloud = setup(
      {},
      { BACKLINE_REVIEW_SKILLS: `${expert}:${join(skills, 'missing')}` },
    )
    cloud.run('70')

    const [review] = cloud.reviews()
    const plugin = option(review, '--plugin-dir') ?? ''
    assert.notEqual(plugin, '')
    assert.equal(plugin.startsWith(skills), false)
    assert.equal(existsSync(plugin), false)
    assert.equal(option(review, '--tools'), 'Read,Grep,Glob,Bash,Skill')
    assert.equal(
      values(review, '--allowedTools').includes(`Read(/${plugin}/**)`),
      true,
    )
    assert.match(promptOf(review), /no nombres a ningún experto/)
  })

  it('never names an expert in the public review', () => {
    const { expert } = expertFolder()
    const cloud = setup(
      {
        review: {
          report: 'Tomás lo ve bien, y TOMAS también. Otra no dice nada.',
          findings: [
            { ...finding('detalle'), what: 'Según Tomás, falta un estado.' },
          ],
        },
      },
      { BACKLINE_REVIEW_SKILLS: expert, BACKLINE_REVIEW_HIDE: 'Tomás, Otra' },
    )
    cloud.run('70')

    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.doesNotMatch(body, /tom[aá]s/i)
    assert.doesNotMatch(body, /\bOtra\b/)
    assert.match(body, /un experto lo ve bien/)
  })

  it('tells the reviewer not to launch a subagent, as this session already is the reviewer', () => {
    const cloud = setup({})
    cloud.run('70')

    assert.match(
      promptOf(cloud.reviews()[0]),
      /no lances un subagente, porque esta sesión ya es el revisor/,
    )
  })

  it('reads only the folder it runs in, with no command that writes and nothing of the home folder', () => {
    const cloud = setup({})
    cloud.run('70')

    const [review] = cloud.reviews()
    const allowed = values(review, '--allowedTools')
    assert.equal(allowed.includes(`Read(/${review?.cwd}/**)`), true)
    for (const tool of ['Read', 'Grep', 'Glob'])
      assert.equal(allowed.includes(tool), false, tool)
    const denied = values(review, '--disallowedTools')
    for (const rule of ['Read(~/**)', 'Bash(*--no-index*)', 'Bash(*--out*)'])
      assert.equal(denied.includes(rule), true, rule)
    assert.match(promptOf(review), /No tienes ninguna orden que escriba/)
  })

  it('runs in a clean copy of main without a branch, and removes it at the end', () => {
    const cloud = setup({})
    cloud.run('70')

    const [review] = cloud.reviews()
    assert.notEqual(review?.cwd, cloud.root)
    assert.equal(review?.head, git(cloud.root, 'rev-parse', 'origin/main'))
    assert.equal(review?.branch, '')
    assert.equal(existsSync(review?.cwd ?? ''), false)
    assert.equal(
      git(cloud.root, 'worktree', 'list').includes(review?.cwd ?? ''),
      false,
    )
    assert.match(promptOf(review), /copia limpia de `main`, sin rama/)
    assert.match(
      promptOf(review),
      /`git show origin\/ticket\/7-example:<ruta>`/,
    )
  })

  it('does not run the review as a background session, nor with the grant', () => {
    const cloud = setup({}, { BACKLINE_BACKGROUND: '1', BACKLINE_GUARDS: '1' })
    cloud.run('70')

    const [review] = cloud.reviews()
    assert.equal(review?.env.BACKLINE_BACKGROUND, undefined)
    assert.equal(review?.env.BACKLINE_GUARDS, undefined)
  })

  it('gives the reviewer the PR, the ticket and steps 1 and 2 of the skill, and nothing of step 3', () => {
    const cloud = setup({})
    cloud.run('70')

    const task = promptOf(cloud.reviews()[0])
    for (const part of [
      'PR #70',
      'ticket #7, «Hoja: crear una hoja»',
      '## 1. Lanzar al revisor',
      '1. Fallos de seguridad.',
      'bloqueante, hay que arreglarlo o detalle',
      '## 2. Comprobar antes de contarlo',
    ])
      assert.equal(task.includes(part), true, part)
    assert.equal(task.includes('## 3.'), false)
  })

  it('stops a review that goes past its time, and leaves it as one without a report', () => {
    const cloud = setup(
      { review: TO_FIX },
      { REVIEW_MS: '3000' },
      { reviewMinutes: 0.005 },
    )
    cloud.run('70')

    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /no ha dado informe/)
    assert.ok(body.includes(MARK(0, 0, 0)))
  })
})

describe('the report of the review', () => {
  it('says how many findings of each severity there are, and what the agent fixes', () => {
    const cloud = setup({
      review: {
        report: 'Informe.',
        findings: ['bloqueante', 'hay que arreglarlo', 'detalle'].map(finding),
      },
    })
    cloud.run('70')

    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /1 bloqueantes, 1 que hay que arreglar y 1 detalles/)
    assert.match(
      body,
      /arregla los hallazgos bloqueantes y los que hay que arreglar, y nada más/,
    )
  })

  it('says there is nothing to fix when it finds nothing', () => {
    const cloud = setup({})
    cloud.run('70')

    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.match(body, /Todo en orden\./)
    assert.match(body, /No hay nada que arreglar antes de David/)
  })

  it('cuts a report too long for GitHub, saying so, and keeps its mark', () => {
    const cloud = setup({
      review: { report: 'a'.repeat(70_000), findings: [finding('detalle')] },
    })
    cloud.run('70')

    const body = field(cloud.posted()[0] ?? [], 'body') ?? ''
    assert.equal(body.length <= 65_536, true, String(body.length))
    assert.match(body, /pasa del límite de GitHub/)
    assert.ok(body.includes(MARK(0, 0, 1, 'd')))
  })
})
