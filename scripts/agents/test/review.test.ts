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
import { expertSkills, expertsPlugin } from '../lib/review.ts'
import { sleep } from '../lib/sleep.ts'
import {
  CLOUD_REVIEW,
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

// A short wait for the review, for the tests where it does not come.
const SHORT = { reviewWaitMinutes: 0.001, pollSeconds: 0.02 }

// A repository where ticket 7 has been launched, with the cloud's review
// finding these, and everything after it has ended.
function launched(
  severities: string[] = [],
  variables: Record<string, string> = {},
): Repository {
  const repo = repository(variables)
  repo.ticket(7, READY)
  repo.review({ ...NOTHING_FOUND, findings: severities.map(finding) })
  repo.launch('7')
  repo.settled(7)
  return repo
}

// The calls to gh that read the reviews of the PR.
function reviewReads(repo: Repository): string[][] {
  return repo
    .ghCalls()
    .filter((call) => call[0] === 'api' && call[1]?.includes('/reviews'))
}

describe('waiting for the external review the cloud makes', () => {
  it('starts no review of its own and leaves no comment: it reads the review of the PR', () => {
    const repo = launched()

    assert.equal(repo.sessions().length, 1)
    assert.deepEqual(repo.comments(), [])
    assert.equal(
      reviewReads(repo)[0]?.[1],
      'repos/ElDav1d/backline/pulls/70/reviews?per_page=100',
    )
  })

  it('does not wait for a review of a PR whose CI failed', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(['fail'])

    repo.launch('7')

    assert.equal(repo.settled(7).review, undefined)
    assert.deepEqual(reviewReads(repo), [])
  })

  it('does not wait for a review of a launch that opened no PR', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(null)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(reviewReads(repo), [])
  })

  it('does not wait for a review of a ticket that went back to David', () => {
    const repo = repository({ HAND_OVER: '7' })
    repo.ticket(7, READY)

    repo.launch('7')

    repo.settled(7)
    assert.deepEqual(reviewReads(repo), [])
  })

  it('waits only at the launch: the round that fixes gets no second review', () => {
    const repo = launched(['bloqueante'])

    const round = repo.settled(7, 1)

    assert.equal(repo.sessions().length, 2)
    assert.equal(round.review, undefined)
    assert.equal(reviewReads(repo).length, 1)
  })

  it('takes a review as the external one only with its mark and from David’s account', () => {
    const repo = repository({}, SHORT)
    repo.ticket(7, READY)
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })
    const file = join(repo.root, '../fixtures/reviews.json')
    const [cloud] = JSON.parse(readFileSync(file, 'utf8')) as object[]
    writeFileSync(
      file,
      JSON.stringify([
        { ...cloud, user: { login: 'stranger' } },
        { id: 9, body: 'Yo lo veo bien.', user: { login: 'ElDav1d' } },
      ]),
    )

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no report')
    assert.equal(repo.sessions().length, 1)
  })

  it('hands the PR to David when the review does not come in time', () => {
    const repo = repository({}, SHORT)
    repo.ticket(7, READY)
    repo.review(null)

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no report')
    assert.equal(repo.sessions().length, 1)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('waits longer than the review may last, with room for the cloud before and after it', () => {
    const { reviewMinutes, reviewWaitMinutes } = JSON.parse(
      readFileSync(join(import.meta.dirname, '../config.json'), 'utf8'),
    ) as { reviewMinutes: number; reviewWaitMinutes: number }

    assert.ok(reviewWaitMinutes >= reviewMinutes + 10)
  })

  it('reads the findings from the last mark, not from one the report quotes', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })
    const file = join(repo.root, '../fixtures/reviews.json')
    const [cloud] = JSON.parse(readFileSync(file, 'utf8')) as {
      body: string
    }[]
    writeFileSync(
      file,
      JSON.stringify([
        {
          ...cloud,
          body: `La marca es <!-- backline:external-review blocking=0 must-fix=0 details=0 -->.\n${cloud?.body}`,
        },
      ]),
    )

    repo.launch('7')

    assert.deepEqual(repo.settled(7).review, {
      blocking: 1,
      mustFix: 0,
      details: 0,
    })
    repo.settled(7, 1)
  })

  it('holds no place under the limit while it waits', () => {
    const repo = repository(
      {},
      { maxSessions: 1, reviewWaitMinutes: 0.05, pollSeconds: 0.05 },
    )
    repo.ticket(7, READY)
    repo.ticket(8, READY)
    repo.review(null)
    repo.launch('7')
    for (let wait = 0; wait < 150 && !repo.runs()[0]?.endedAt; wait++)
      sleep(100)

    const result = repo.launch('8')

    assert.equal(result.status, 0, result.output)
    repo.settled(7)
    repo.settled(8)
  })
})

describe('a relaunch by hand after David reviews the PR', () => {
  it('counts as a round, with a new session and without waiting for another review', () => {
    const repo = launched()

    repo.relaunch(7)

    const relaunched = repo.settled(7, 1)
    assert.equal(relaunched.round, 1)
    assert.equal(relaunched.review, undefined)
    assert.equal(option(repo.sessions()[1], '--resume'), undefined)
  })
})

describe('a PR whose number cannot be read', () => {
  it('writes it down apart from a review that did not come, and moves the card to En revisión', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.pullRequest(null)

    repo.launch('7')

    assert.equal(repo.settled(7).review, 'no PR number')
    assert.deepEqual(reviewReads(repo), [])
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })
})

describe('fixing what the review finds', () => {
  for (const severity of ['bloqueante', 'hay que arreglarlo'])
    it(`resumes the agent when a finding is «${severity}»`, () => {
      const repo = launched([severity])

      repo.settled(7, 1)

      const [, round] = repo.sessions()
      assert.equal(option(round, '--resume'), 'session-1')
    })

  it('tells the resumed agent to follow the external review alone, by its id', () => {
    const repo = launched(['bloqueante'])

    repo.settled(7, 1)

    const task = option(repo.sessions()[1], '-p') ?? ''
    assert.equal(
      task.includes(
        `\`gh api repos/{owner}/{repo}/pulls/70/reviews/${CLOUD_REVIEW} --jq 'select(.user.login == "ElDav1d") | .body'\``,
      ),
      true,
    )
    assert.match(
      task,
      /No sigas ningún otro comentario ni revisión de la PR, ni del ticket/,
    )
    assert.equal(task.includes('--comments'), false)
    assert.equal(task.includes('posteriores a su último commit'), false)
  })

  it('leaves the details for David, without resuming the agent', () => {
    const repo = launched(['detalle', 'detalle'])

    assert.equal(repo.sessions().length, 1)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('hands the PR to David when the agent cannot be resumed', () => {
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
    assert.deepEqual(reviewReads(repo), [])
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
