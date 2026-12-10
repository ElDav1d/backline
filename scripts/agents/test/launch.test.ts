import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { git } from '../../../.claude/hooks/test/helpers.ts'
import { READY, repository, type Session } from './helpers.ts'

const { maxSessions } = JSON.parse(
  readFileSync(join(import.meta.dirname, '../config.json'), 'utf8'),
) as { maxSessions: number }

function option(
  session: Session | undefined,
  name: string,
): string | undefined {
  const args = session?.args ?? []
  return args[args.indexOf(name) + 1]
}

describe('launching an agent on a ticket', () => {
  it('creates the worktree and the branch, and starts a background session there with the ticket as its task', () => {
    const repo = repository()
    repo.ticket(7, READY)

    const result = repo.launch('7', 'create-sheet')

    assert.equal(result.status, 0, result.output)
    repo.finished(7)
    const [session] = repo.sessions()
    const worktree = join(repo.root, '.claude/worktrees/ticket-7')
    assert.equal(session?.cwd, worktree)
    assert.equal(
      git(worktree, 'branch', '--show-current'),
      'ticket/7-create-sheet',
    )
    assert.equal(
      git(worktree, 'rev-parse', 'HEAD'),
      git(repo.root, 'rev-parse', 'origin/main'),
    )
    assert.equal(
      option(session, '-p')?.includes('#7, «Hoja: crear una hoja»'),
      true,
    )
    assert.equal(option(session, '-p')?.includes('- [ ] Se crea'), true)
    assert.equal(session?.env.BACKLINE_BACKGROUND, '1')
  })

  it('starts the session with Node 24 first in the PATH', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.launch('7')

    repo.finished(7)
    const [session] = repo.sessions()
    assert.equal(session?.env.PATH?.split(':')[0], dirname(process.execPath))
  })

  it('names the branch after the ticket when it gets no summary', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.launch('7')

    assert.equal(repo.finished(7).branch, 'ticket/7-crear-una-hoja')
  })

  it('gives the most capable tickets Opus with high effort', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.launch('7')

    repo.finished(7)
    const [session] = repo.sessions()
    assert.equal(option(session, '--model'), 'opus')
    assert.equal(option(session, '--effort'), 'high')
  })

  it('gives the intermediate tickets Sonnet with medium effort', () => {
    const repo = repository()
    repo.ticket(7, {
      body: '- **Modelo de partida:** El intermedio\n',
    })

    repo.launch('7')

    repo.finished(7)
    const [session] = repo.sessions()
    assert.equal(option(session, '--model'), 'sonnet')
    assert.equal(option(session, '--effort'), 'medium')
  })

  it('refuses a ticket whose starting model it does not know', () => {
    const repo = repository()
    repo.ticket(7, { body: 'Sin notas.' })

    const result = repo.launch('7')

    assert.equal(result.status, 1)
    assert.match(result.output, /modelo de partida/)
    assert.deepEqual(repo.sessions(), [])
  })

  it('grants the guard configuration only to an environment or skeleton ticket', () => {
    const granted = repository()
    granted.ticket(7, { title: 'Entorno: algo' })
    const plain = repository({ BACKLINE_GUARDS: '1' })
    plain.ticket(7, READY)

    granted.launch('7')
    plain.launch('7')

    granted.finished(7)
    plain.finished(7)
    assert.equal(granted.sessions()[0]?.env.BACKLINE_GUARDS, '1')
    assert.equal(plain.sessions()[0]?.env.BACKLINE_GUARDS, undefined)
  })

  it('moves the ticket to En curso on the board', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.launch('7')

    const move = repo.ghCalls().find((call) => call[1] === 'item-edit')
    assert.deepEqual(move, [
      'project',
      'item-edit',
      '--id',
      'ITEM_7',
      '--project-id',
      BOARD.id,
      '--field-id',
      BOARD.status,
      '--single-select-option-id',
      BOARD.inProgress,
    ])
  })
})

describe('refusing to launch', () => {
  it('refuses a ticket without the ready-for-agent label', () => {
    const repo = repository()
    repo.ticket(7, { labels: ['ready-for-human'] })

    const result = repo.launch('7')

    assert.equal(result.status, 1)
    assert.match(result.output, /ready-for-agent/)
    assert.deepEqual(repo.sessions(), [])
    assert.deepEqual(repo.runs(), [])
  })

  it('refuses a ticket with open blockers', () => {
    const repo = repository()
    repo.ticket(7, { blockedBy: 2 })

    const result = repo.launch('7')

    assert.equal(result.status, 1)
    assert.match(result.output, /2 bloqueos abiertos/)
    assert.deepEqual(repo.sessions(), [])
  })

  it('launches no more sessions than the configured limit', () => {
    const repo = repository()
    repo.ticket(7, READY)
    for (let ticket = 1; ticket <= maxSessions; ticket++)
      repo.record({ ticket, pid: process.pid })

    const result = repo.launch('7')

    assert.equal(result.status, 1)
    assert.match(result.output, new RegExp(`el tope es ${maxSessions}`))
    assert.deepEqual(repo.sessions(), [])
  })

  it('does not count the sessions that have ended', () => {
    const repo = repository()
    repo.ticket(7, READY)
    for (let ticket = 1; ticket <= maxSessions; ticket++)
      repo.record({
        ticket,
        pid: process.pid,
        endedAt: new Date().toISOString(),
      })

    const result = repo.launch('7')

    assert.equal(result.status, 0, result.output)
  })
})

describe('the database of each worktree', () => {
  it('gives each worktree its own database, inside a single PostgreSQL', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.ticket(8, READY)

    repo.launch('7')
    repo.launch('8')

    repo.finished(7)
    repo.finished(8)
    const urls = repo.sessions().map((session) => session.env.DATABASE_URL)
    assert.deepEqual(urls.sort(), [
      'postgresql://postgres:postgres@localhost:5432/backline_ticket_7',
      'postgresql://postgres:postgres@localhost:5432/backline_ticket_8',
    ])
    const created = repo
      .dockerCalls()
      .filter((call) => call.includes('createdb'))
    assert.deepEqual(created, [
      [
        'exec',
        'backline-postgres',
        'createdb',
        '--username',
        'postgres',
        'backline_ticket_7',
      ],
      [
        'exec',
        'backline-postgres',
        'createdb',
        '--username',
        'postgres',
        'backline_ticket_8',
      ],
    ])
  })
})
