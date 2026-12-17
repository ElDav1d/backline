import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { git } from '../../../.claude/hooks/test/helpers.ts'
import { expertSkills, expertsPlugin } from '../lib/review.ts'
import { sleep } from '../lib/sleep.ts'
import {
  finding,
  NOTHING_FOUND,
  READY,
  repository,
  type Repository,
  type Session,
} from './helpers.ts'

function option(
  session: Session | undefined,
  name: string,
): string | undefined {
  const args = session?.args ?? []
  const index = args.indexOf(name)
  return index < 0 ? undefined : args[index + 1]
}

// The values of an option that takes several, up to the next option.
function values(session: Session | undefined, name: string): string[] {
  const args = session?.args ?? []
  const start = args.indexOf(name)
  if (start < 0) return []
  const rest = args.slice(start + 1)
  const end = rest.findIndex((arg) => arg.startsWith('--'))
  return end < 0 ? rest : rest.slice(0, end)
}

// A repository where ticket 7 has been launched, with the review answering
// these findings, and everything after it has ended.
function launched(
  severities: string[] = [],
  variables: Record<string, string> = {},
  title = READY.title,
): Repository {
  const repo = repository(variables)
  repo.ticket(7, { ...READY, title })
  repo.review({ ...NOTHING_FOUND, findings: severities.map(finding) })
  repo.launch('7')
  repo.settled(7)
  return repo
}

describe('the external review of a PR before it reaches David', () => {
  it('starts a new session in the worktree, with the most capable model and read only, when the launch leaves its PR green', () => {
    const repo = launched([], {}, 'Entorno: algo')

    const [review] = repo.reviews()

    assert.equal(repo.reviews().length, 1)
    assert.equal(option(review, '--resume'), undefined)
    assert.equal(option(review, '--model'), 'opus')
    assert.equal(option(review, '--effort'), 'high')
    assert.equal(option(review, '--permission-mode'), 'dontAsk')
    assert.equal(option(review, '--setting-sources'), 'project')
    assert.equal(review?.args.includes('--strict-mcp-config'), true)
    assert.equal(option(review, '--tools'), 'Read,Grep,Glob,Bash')
    const allowed = values(review, '--allowedTools')
    for (const tool of ['Edit', 'Write', 'Bash', 'Bash(gh pr comment:*)'])
      assert.equal(allowed.includes(tool), false, tool)
  })

  it('loads no expert skill when BACKLINE_REVIEW_SKILLS does not name one', () => {
    const repo = launched()

    const [review] = repo.reviews()

    assert.equal(option(review, '--plugin-dir'), undefined)
    assert.equal(values(review, '--allowedTools').includes('Skill'), false)
    assert.doesNotMatch(option(review, '-p') ?? '', /skills de expertos/)
  })

  it('lets the reviewer consult the expert skills that BACKLINE_REVIEW_SKILLS names, from a copy it removes at the end', () => {
    const skills = mkdtempSync(join(tmpdir(), 'skills-'))
    const expert = join(skills, 'tomas-ui')
    mkdirSync(expert)
    writeFileSync(join(expert, 'SKILL.md'), '---\nname: tomas-ui\n---\n')

    const repo = launched([], {
      BACKLINE_REVIEW_SKILLS: `${expert}:${join(skills, 'missing')}`,
    })

    const [review] = repo.reviews()
    const plugin = option(review, '--plugin-dir') ?? ''
    assert.notEqual(plugin, '')
    assert.equal(plugin.startsWith(skills), false)
    assert.equal(existsSync(plugin), false)
    assert.equal(option(review, '--tools'), 'Read,Grep,Glob,Bash,Skill')
    const allowed = values(review, '--allowedTools')
    assert.equal(allowed.includes(`Read(/${plugin}/**)`), true)
    assert.match(option(review, '-p') ?? '', /no nombres a ningún experto/)
  })

  it('never names an expert in the public comment', () => {
    const skills = mkdtempSync(join(tmpdir(), 'skills-'))
    const expert = join(skills, 'tomas-ui')
    mkdirSync(expert)
    writeFileSync(join(expert, 'SKILL.md'), '---\nname: tomas-ui\n---\n')
    const repo = repository({
      BACKLINE_REVIEW_SKILLS: expert,
      BACKLINE_REVIEW_HIDE: 'Tomás, Otra',
    })
    repo.ticket(7, READY)
    repo.review({
      report: 'Tomás lo ve bien, y TOMAS también. Otra no dice nada.',
      findings: [
        { ...finding('detalle'), what: 'Según Tomás, falta un estado.' },
      ],
    })

    repo.launch('7')
    repo.settled(7)

    const [body = ''] = repo.comments()
    assert.doesNotMatch(body, /tom[aá]s/i)
    assert.doesNotMatch(body, /\bOtra\b/)
    assert.match(body, /un experto lo ve bien/)
  })

  it('tells the reviewer not to launch a subagent, as this session already is the reviewer', () => {
    const repo = launched()

    const [review] = repo.reviews()

    assert.match(
      option(review, '-p') ?? '',
      /no lances un subagente, porque esta sesión ya es el revisor/,
    )
  })

  it('denies every command that writes its output into a file', () => {
    const repo = launched()

    const [review] = repo.reviews()

    const denied = values(review, '--disallowedTools')
    assert.equal(denied.includes('Bash(*--out*)'), true)
    assert.match(
      option(review, '-p') ?? '',
      /No tienes ninguna orden que escriba/,
    )
  })

  it('reads only the folder it runs in, and nothing of the home folder', () => {
    const repo = launched()

    const [review] = repo.reviews()

    const allowed = values(review, '--allowedTools')
    assert.equal(allowed.includes(`Read(/${review?.cwd}/**)`), true)
    for (const tool of ['Read', 'Grep', 'Glob'])
      assert.equal(allowed.includes(tool), false, tool)
    const denied = values(review, '--disallowedTools')
    assert.equal(denied.includes('Read(~/**)'), true)
    assert.equal(denied.includes('Bash(*--no-index*)'), true)
  })

  it('runs in a clean copy of main without a branch, not in the copy of the agent, and removes it at the end', () => {
    const repo = launched()

    const [review] = repo.reviews()

    assert.notEqual(review?.cwd, join(repo.root, '.claude/worktrees/ticket-7'))
    assert.equal(review?.git?.head, git(repo.root, 'rev-parse', 'origin/main'))
    assert.equal(review?.git?.branch, '')
    assert.equal(existsSync(review?.cwd ?? ''), false)
    assert.equal(
      git(repo.root, 'worktree', 'list').includes(review?.cwd ?? ''),
      false,
    )
    assert.match(option(review, '-p') ?? '', /copia limpia de `main`, sin rama/)
    assert.match(
      option(review, '-p') ?? '',
      /`git show origin\/ticket\/7-crear-una-hoja:<ruta>`/,
    )
  })

  it('does not run the review as a background session, nor with the grant', () => {
    const repo = launched([], {}, 'Entorno: algo')

    const [review] = repo.reviews()

    assert.equal(review?.env.BACKLINE_BACKGROUND, undefined)
    assert.equal(review?.env.BACKLINE_GUARDS, undefined)
  })

  it('gives the reviewer the PR, the ticket and steps 1 and 2 of the skill, and nothing of step 3', () => {
    const repo = launched()

    const task = option(repo.reviews()[0], '-p') ?? ''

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

  it('does not review a PR whose CI failed', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(['fail'])

    repo.launch('7')

    assert.equal(repo.settled(7).review, undefined)
    assert.deepEqual(repo.reviews(), [])
    assert.deepEqual(repo.comments(), [])
  })

  it('does not review a launch that opened no PR', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(null)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(repo.reviews(), [])
  })

  it('does not review a ticket that went back to David', () => {
    const repo = repository({ HAND_OVER: '7' })
    repo.ticket(7, READY)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(repo.reviews(), [])
  })

  it('reviews a PR once: the round that fixes it gets no second review', () => {
    const repo = launched(['bloqueante'])

    repo.settled(7, 1)

    assert.equal(repo.sessions().length, 2)
    assert.equal(repo.reviews().length, 1)
  })
})

describe('a relaunch by hand after David reviews the PR', () => {
  it('counts as a round, with a new session and without another review', () => {
    const repo = launched()

    repo.relaunch(7)

    const relaunched = repo.settled(7, 1)
    assert.equal(relaunched.round, 1)
    assert.equal(repo.reviews().length, 1)
    assert.equal(option(repo.sessions()[1], '--resume'), undefined)
  })
})

describe('the report of the review', () => {
  it('goes to the PR as a comment, also when the review finds nothing', () => {
    const repo = launched()

    const [comment = ''] = repo.comments()

    assert.equal(repo.comments().length, 1)
    assert.match(comment, /Revisión externa/)
    assert.match(comment, /Todo en orden\./)
    assert.match(comment, /No hay nada que arreglar antes de David/)
  })

  it('says how many findings of each severity there are', () => {
    const repo = launched(['bloqueante', 'hay que arreglarlo', 'detalle'])

    assert.match(
      repo.comments()[0] ?? '',
      /1 bloqueantes, 1 que hay que arreglar y 1 detalles/,
    )
  })

  it('cuts a report too long for GitHub, saying so, and keeps what the agent has to do', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.review({ report: 'a'.repeat(70_000), findings: [finding('detalle')] })

    repo.launch('7')

    repo.settled(7)
    const [comment = ''] = repo.comments()
    assert.equal(comment.length <= 65_536, true, String(comment.length))
    assert.match(comment, /pasa del límite de GitHub/)
    assert.match(comment, /No hay nada que arreglar antes de David/)
  })

  it('keeps the report in the record when the comment cannot be left, and hands the PR to David without resuming', () => {
    const repo = repository({ COMMENT_FAILS: '1' })
    repo.ticket(7, READY)
    repo.review({
      report: 'Un fallo serio.',
      findings: [finding('bloqueante')],
    })

    repo.launch('7')

    assert.match(repo.settled(7).reviewReport ?? '', /Un fallo serio\./)
    assert.equal(repo.sessions().length, 1)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('says so in the PR when the review gives no report', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.review(null)

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no report')
    assert.match(repo.comments()[0] ?? '', /no ha dado informe/)
    assert.equal(existsSync(repo.reviews()[0]?.cwd ?? ''), false)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })
})

describe('a PR whose number cannot be read', () => {
  it('writes it down apart from a review without a report, and moves the card to En revisión', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.pullRequest(null)

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no PR number')
    assert.deepEqual(repo.reviews(), [])
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })
})

describe('the review under the limit of sessions', () => {
  it('holds a place under the limit while it lasts', () => {
    const repo = repository({ REVIEW_MS: '2000' }, { maxSessions: 1 })
    repo.ticket(7, READY)
    repo.ticket(8, READY)
    repo.launch('7')
    for (let wait = 0; wait < 150 && repo.reviews().length === 0; wait++)
      sleep(100)

    const result = repo.launch('8')

    assert.equal(result.status, 1, result.output)
    assert.match(result.output, /el tope es 1/)
    repo.settled(7)
  })

  it('waits for a place before it starts', () => {
    const repo = repository({}, { maxSessions: 1, pollSeconds: 0.05 })
    repo.ticket(7, READY)
    repo.checks(['pending'])
    repo.launch('7')
    for (let wait = 0; wait < 150 && !repo.runs()[0]?.endedAt; wait++)
      sleep(100)
    const other = { ticket: 1, startedAt: '2026-12-15T09:00:00.000Z' }
    repo.record({ ...other, pid: process.pid })
    repo.checks(['pass'])

    sleep(1500)

    assert.deepEqual(repo.reviews(), [])
    repo.record({ ...other, endedAt: '2026-12-15T10:00:00.000Z' })
    repo.settled(7)
    assert.equal(repo.reviews().length, 1)
  })
})

describe('the time of the review', () => {
  it('stops a review that goes past its time, as one without a report', () => {
    const repo = repository({ REVIEW_MS: '3000' }, { reviewMinutes: 0.005 })
    repo.ticket(7, READY)
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no report')
    assert.match(repo.comments()[0] ?? '', /no ha dado informe/)
    assert.equal(repo.sessions().length, 1)
  })
})

describe('fixing what the review finds', () => {
  for (const severity of ['bloqueante', 'hay que arreglarlo'])
    it(`resumes the agent when a finding is «${severity}»`, () => {
      const repo = launched([severity])

      repo.settled(7, 1)

      const [, round] = repo.sessions()
      assert.equal(option(round, '--resume'), 'session-1')
      assert.match(
        repo.comments()[0] ?? '',
        /arregla los hallazgos bloqueantes y los que hay que arreglar, y nada más/,
      )
    })

  it('tells the resumed agent to follow the review comment alone, by its id', () => {
    const repo = launched(['bloqueante'])

    repo.settled(7, 1)

    const task = option(repo.sessions()[1], '-p') ?? ''
    assert.match(task, /issues\/comments\/123/)
    assert.match(task, /No sigas ningún otro comentario ni revisión de la PR/)
    assert.equal(task.includes('--comments'), false)
    assert.equal(task.includes('posteriores a su último commit'), false)
  })

  it('leaves the details for David, without resuming the agent', () => {
    const repo = launched(['detalle', 'detalle'])

    assert.equal(repo.sessions().length, 1)
    assert.match(repo.comments()[0] ?? '', /quedan para él/)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('hands the PR to David with the report when the agent cannot be resumed', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })
    repo.pullRequest({ comments: [] })

    repo.launch('7')

    repo.settled(7)
    assert.equal(repo.sessions().length, 1)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })
})

describe('the card of the ticket on the board', () => {
  it('takes the card back to En curso while the PR is reviewed, and moves it to En revisión when there is nothing to fix', () => {
    const repo = launched()

    assert.deepEqual(repo.columns(), [
      BOARD.inProgress,
      BOARD.inProgress,
      BOARD.inReview,
    ])
  })

  it('moves the card to En revisión only when the round of fixes ends green', () => {
    const repo = launched(['hay que arreglarlo'])

    repo.settled(7, 1)

    assert.deepEqual(repo.columns(), [
      BOARD.inProgress,
      BOARD.inProgress,
      BOARD.inReview,
    ])
  })

  it('leaves the card in En curso when the round of fixes ends red', () => {
    const repo = launched(['hay que arreglarlo'], { ROUND_RED: '1' })

    repo.settled(7, 1)

    assert.deepEqual(repo.columns(), [BOARD.inProgress, BOARD.inProgress])
  })

  it('moves a PR whose CI does not end in time to En revisión, saying so, without a review', () => {
    const repo = repository({}, { pollSeconds: 0.001 })
    repo.ticket(7, READY)
    repo.checks(['pending'])

    repo.launch('7')

    assert.equal(repo.settled(7).ciGreenFirstTime, null)
    assert.deepEqual(repo.reviews(), [])
    assert.match(repo.comments()[0] ?? '', /No se sabe cómo acaba la CI/)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('leaves a launch that opened no PR in En curso, without a comment', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(null)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(repo.comments(), [])
    assert.equal(repo.columns().includes(BOARD.inReview), false)
  })

  it('moves a launch whose CI failed to En revisión, as it is', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(['fail'])

    repo.launch('7')

    repo.settled(7)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('does not take a ticket that went back to David out of Bloqueado', () => {
    const repo = repository({ HAND_OVER: '7' })
    repo.ticket(7, READY)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(repo.columns(), [BOARD.inProgress])
  })
})

describe('the record of the review', () => {
  it('writes down how many findings of each severity the review found', () => {
    const repo = launched([
      'bloqueante',
      'hay que arreglarlo',
      'hay que arreglarlo',
      'detalle',
    ])

    assert.deepEqual(repo.settled(7).review, {
      blocking: 1,
      mustFix: 2,
      details: 1,
    })
  })

  it('writes down a review that found nothing as zeros', () => {
    const repo = launched()

    assert.deepEqual(repo.settled(7).review, {
      blocking: 0,
      mustFix: 0,
      details: 0,
    })
  })
})

describe('the expert skills of the external review', () => {
  // A folder of skills with one expert, `tomas-ui`, and what else a test adds.
  function skillsFolder(): { skills: string; expert: string } {
    const skills = mkdtempSync(join(tmpdir(), 'skills-'))
    const expert = join(skills, 'tomas-ui')
    mkdirSync(join(expert, 'resources'), { recursive: true })
    writeFileSync(join(expert, 'SKILL.md'), '---\nname: tomas-ui\n---\n')
    writeFileSync(join(expert, 'resources/criteria.md'), 'Criterio.\n')
    return { skills, expert }
  }

  // What expertSkills() answers, and what it writes in the log, with the
  // variable set to this.
  function listed(variable: string | undefined): {
    skills: string[]
    log: string
  } {
    const before = process.env.BACKLINE_REVIEW_SKILLS
    const write = process.stderr.write.bind(process.stderr)
    let log = ''
    if (variable === undefined) delete process.env.BACKLINE_REVIEW_SKILLS
    else process.env.BACKLINE_REVIEW_SKILLS = variable
    process.stderr.write = ((chunk: string) => {
      log += chunk
      return true
    }) as typeof process.stderr.write
    try {
      return { skills: expertSkills(), log }
    } finally {
      process.stderr.write = write
      if (before === undefined) delete process.env.BACKLINE_REVIEW_SKILLS
      else process.env.BACKLINE_REVIEW_SKILLS = before
    }
  }

  it('says in the log that the review has no experts when the variable names none', () => {
    const { skills, log } = listed(undefined)

    assert.deepEqual(skills, [])
    assert.match(log, /Revisión sin expertos/)
  })

  it('leaves out, saying why, a folder without SKILL.md and one with a link inside', () => {
    const { skills, expert } = skillsFolder()
    const linked = join(skills, 'linked-ui')
    mkdirSync(join(linked, 'resources'), { recursive: true })
    writeFileSync(join(linked, 'SKILL.md'), '---\nname: linked-ui\n---\n')
    symlinkSync(tmpdir(), join(linked, 'resources/private'))
    const missing = join(skills, 'missing')

    const result = listed([expert, missing, linked].join(':'))

    assert.deepEqual(result.skills, [expert])
    assert.match(result.log, new RegExp(`${missing}: no tiene SKILL.md`))
    assert.match(result.log, new RegExp(`${linked}: tiene un enlace dentro`))
  })

  it('builds a plugin named experts with a copy of each skill and its files', () => {
    const { expert } = skillsFolder()

    const plugin = expertsPlugin([expert])

    assert.deepEqual(
      JSON.parse(
        readFileSync(join(plugin, '.claude-plugin/plugin.json'), 'utf8'),
      ),
      { name: 'experts', version: '0.0.0' },
    )
    assert.equal(
      readFileSync(join(plugin, 'skills/tomas-ui/SKILL.md'), 'utf8'),
      '---\nname: tomas-ui\n---\n',
    )
    assert.equal(
      existsSync(join(plugin, 'skills/tomas-ui/resources/criteria.md')),
      true,
    )
  })
})
