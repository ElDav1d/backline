import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { git } from '../../../.claude/hooks/test/helpers.ts'
import { closeCopy, databasesOf, openCopy } from '../lib/copy.ts'
import { readRun, writeRun, type Run } from '../lib/runs.ts'
import { finding, NOTHING_FOUND, type Repository } from './helpers.ts'
import {
  CLOSED,
  DECIDED,
  FAILS,
  option,
  phasesOf,
  ready,
  run,
  WORKS,
} from './chain-helpers.ts'

const NO_ANSWER = [null, null]

function ticketComments(repo: Repository): string[] {
  return repo
    .ghCalls()
    .filter(([command, action]) => command === 'issue' && action === 'comment')
    .map((call) => call.at(-1) ?? '')
}

// The ticket is David's: a comment that says why, its labels and its column.
function handedOver(repo: Repository, reason: RegExp): void {
  assert.equal(ticketComments(repo).length, 1)
  assert.match(ticketComments(repo)[0] ?? '', reason)
  assert.deepEqual(repo.ticketNow(7).labels, ['agent-stuck'])
  assert.equal(repo.columns().at(-1), BOARD.blocked)
  assert.equal(repo.runs().at(-1)?.returned, true)
}

describe('a phase that ends without its result', () => {
  it('is repeated once, in another session', () => {
    const repo = ready({
      decide: [null, DECIDED],
      build: ['nothing', 'pr'],
      verify: [null, WORKS],
      close: [{ ...CLOSED, description: 'Sin el enlace.' }, CLOSED],
    })

    run(repo)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions), [
      'Decidir',
      'Decidir',
      'Construir',
      'Construir',
      'Verificar',
      'Verificar',
      'Cerrar',
      'Cerrar',
    ])
    assert.equal(
      sessions.some(({ args }) => args.includes('--resume')),
      false,
    )
    assert.equal(sessions[3]?.cwd, sessions[2]?.cwd)
    // The repeated construction is not a round: its PR gets its review.
    const builds = repo.runs().filter(({ phase }) => phase === 'build')
    assert.equal(builds[1]?.round, undefined)
    assert.deepEqual(builds[1]?.review, { blocking: 0, mustFix: 0, details: 0 })
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  for (const [phase, name, sessions] of [
    ['decide', 'Decidir', 2],
    ['verify', 'Verificar', 4],
    ['close', 'Cerrar', 5],
  ] as const)
    it(`stops the chain when «${name}» fails twice`, () => {
      const repo = ready({ [phase]: NO_ANSWER })

      run(repo)

      assert.equal(repo.sessions().length, sessions)
      handedOver(repo, new RegExp(`«${name}» ha terminado 2 veces`))
    })

  it('stops the chain when the construction opens no PR twice', () => {
    const repo = ready({ build: ['nothing', 'nothing'] })

    run(repo)

    assert.deepEqual(phasesOf(repo.sessions()), [
      'Decidir',
      'Construir',
      'Construir',
    ])
    handedOver(repo, /«Construir» ha terminado 2 veces/)
  })
})

describe('a ticket that goes back to David', () => {
  it('stops at a contradiction, without choosing', () => {
    const repo = ready(
      {
        decide: [
          { contradiction: 'El ADR 5 dice que no, y Adams.', decisions: [] },
        ],
      },
      { BACKLINE_REVIEW_HIDE: 'adams' },
    )

    run(repo)

    assert.deepEqual(phasesOf(repo.sessions()), ['Decidir'])
    handedOver(repo, /El ADR 5 dice que no, y un experto\./)
    assert.equal(repo.ticketNow(7).body.includes('Decisiones'), false)
  })

  it('says why the construction could not start without hidden words or paths of the computer', () => {
    const repo = ready({}, { BACKLINE_REVIEW_HIDE: 'copia' })
    const worktree = join(repo.root, '.claude/worktrees/ticket-7')
    // git refuses a folder it still remembers, naming its whole path.
    git(repo.root, 'worktree', 'add', '--quiet', '--detach', worktree)
    rmSync(worktree, { recursive: true })

    run(repo)

    handedOver(repo, /No se puede crear la un experto de trabajo/)
    const [comment = ''] = ticketComments(repo)
    assert.match(comment, /'\.\/\.claude\/worktrees\/ticket-7'/)
    assert.equal(comment.includes(repo.root), false)
  })

  it('stops when the agent that builds hands it over, without another comment', () => {
    const repo = ready({ build: ['stuck'] })

    run(repo)

    assert.deepEqual(phasesOf(repo.sessions()), ['Decidir', 'Construir'])
    assert.deepEqual(ticketComments(repo), [])
  })
})

describe('a chain that is cut', () => {
  it('goes on at the first phase without a result, and removes the copy the cut one left', () => {
    const repo = ready({ verify: ['cut', WORKS] })
    run(repo)
    assert.deepEqual(phasesOf(repo.sessions()), [
      'Decidir',
      'Construir',
      'Verificar',
    ])

    repo.phases('7')
    repo.chained(7)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions).slice(3), ['Verificar', 'Cerrar'])
    assert.equal(existsSync(sessions[2]?.cwd ?? ''), false)
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('does nothing more when every phase has its result', () => {
    const repo = ready()
    run(repo)

    run(repo)

    assert.equal(repo.sessions().length, 4)
  })

  it('fixes what the reviews ask when the agent was cut with its PR already open', () => {
    const repo = ready({
      build: ['cut with its PR open'],
      verify: [FAILS, WORKS],
    })
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })

    run(repo)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions), [
      'Decidir',
      'Construir',
      'resume',
      'Verificar',
      'resume',
      'Verificar',
      'Cerrar',
    ])
    for (const round of [sessions[2], sessions[4]])
      assert.equal(
        option(round, '--resume'),
        option(sessions[1], '--session-id'),
      )
  })

  it('finishes what a construction left when it was cut waiting for its review', () => {
    const repo = ready({ verify: [WORKS, WORKS], close: ['cut', CLOSED] })
    run(repo)
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })
    const [build] = repo.runs().filter(({ phase }) => phase === 'build')
    const cut = { ...build } as Run
    delete cut.returned
    delete cut.review
    delete cut.ciGreenFirstTime
    // The record as it was before the CI ended.
    const file = join(
      repo.root,
      '.claude/runs',
      `7-${build?.startedAt.replace(/[:.]/g, '-')}.json`,
    )
    writeRun(file, cut)

    repo.phases('7')
    repo.chained(7)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions).slice(4), [
      'resume',
      'Verificar',
      'Cerrar',
    ])
    assert.equal(
      option(sessions[4], '--resume'),
      option(sessions[1], '--session-id'),
    )
    assert.deepEqual(readRun(file).review, {
      blocking: 1,
      mustFix: 0,
      details: 0,
    })
  })
})

describe('refusing to start the chain', () => {
  function refused(repo: Repository, reason: RegExp): void {
    const { status, output } = repo.phases('7')
    assert.equal(status, 1, output)
    assert.match(output, reason)
    assert.deepEqual(repo.sessions(), [])
  }

  it('refuses what the launcher refuses', () => {
    const repo = ready()
    repo.ticket(7, { labels: ['ready-for-human'] })
    refused(repo, /ready-for-agent/)
    repo.ticket(7, { blockedBy: 2 })
    refused(repo, /2 bloqueos abiertos/)
    repo.ticket(7, { body: 'Sin notas.' })
    refused(repo, /modelo de partida/)
    repo.ticket(7, {})
    for (const ticket of [1, 2]) repo.record({ ticket, pid: process.pid })
    refused(repo, /el tope es 2/)
  })

  it('refuses a ticket whose PR is no longer open', () => {
    const repo = ready()
    repo.pullRequest({ state: 'MERGED' })

    refused(repo, /ya no está abierta/)
  })

  it('refuses a second chain of the same ticket while the first one runs', () => {
    const repo = ready()
    repo.phases('7')

    const { status, output } = repo.phases('7')

    assert.equal(status, 1)
    assert.match(output, /ya está en marcha/)
    repo.chained(7)
    assert.equal(repo.sessions().length, 4)
  })
})

describe('the copy of a phase', () => {
  it('is removed with the servers still running in it and with its databases, and no other', async () => {
    const repo = ready()
    const folder = openCopy(repo.root, 'ticket-7-verify', 'origin/main')
    assert.equal(git(folder, 'branch', '--show-current'), '')
    const server = spawn('sleep', ['100'], { cwd: folder })
    const other = spawn('sleep', ['100'], { cwd: repo.root })
    const ended = new Promise((resolve) => server.on('exit', resolve))
    const mine = `${databasesOf(folder)}verify`
    repo.databases([mine, 'backline_other_verify'])

    const before = { ...process.env }
    Object.assign(process.env, repo.env)
    closeCopy(repo.root, folder)
    process.env = before

    await ended
    assert.equal(server.signalCode, 'SIGTERM')
    assert.equal(other.exitCode ?? other.signalCode, null)
    other.kill()
    assert.equal(existsSync(folder), false)
    const drops = repo
      .dockerCalls()
      .map((call) => call.at(-1) ?? '')
      .filter((query) => query.startsWith('drop'))
    assert.deepEqual(drops, [`drop database if exists "${mine}" with (force)`])
  })
})
