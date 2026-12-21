import assert from 'node:assert/strict'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { workingCopy, write } from '../../../.claude/hooks/test/helpers.ts'
import { github, runScript, type Call, type Ticket } from './helpers.ts'

const TITLE = 'Mutantes vivos nuevos en el dominio del servidor'
const WEB_TITLE = 'Mutantes vivos nuevos en el modelo de la web'
const EXPIRED =
  'Sobrevive:\n\n`app.domain.deal.deal_state`\n\n```diff\n- now >= deadline\n+ now > deadline\n```'
const MARKED =
  'Aceptado y ya no sobrevive:\n\n`app.domain.permissions.may`\n\n```diff\n- state_for(who)\n+ state_for(None)\n```'

// What the night asks GitHub to do with a report of those mutants, when
// GitHub has those open tickets.
function night(
  found: string[] | null,
  tickets: Record<string, Ticket> = {},
  extra: string[] = [],
): Call[] {
  const root = workingCopy()
  const gitHub = github(root, tickets)
  if (found) write(root, 'report.json', JSON.stringify(found))
  const result = runScript(
    'mutants-ticket.ts',
    root,
    [join(root, 'report.json'), ...extra],
    gitHub.env,
  )
  assert.equal(result.status, 0, result.stdout)
  return gitHub.calls().filter(([, action]) => action !== 'list')
}

describe('after the mutants of the night', () => {
  it('opens a ticket for David with every mutant found, when none is open', () => {
    const [create = [], ...others] = night([EXPIRED, MARKED], {
      3: { title: 'Otro ticket', body: EXPIRED },
    })

    assert.deepEqual(create.slice(0, 7), [
      'issue',
      'create',
      '--title',
      TITLE,
      '--label',
      'ready-for-human',
      '--body',
    ])
    assert.ok(create[7]?.includes(EXPIRED))
    assert.ok(create[7]?.includes(MARKED))
    assert.deepEqual(others, [])
  })

  it('adds to the open ticket only the mutants it does not list yet', () => {
    const calls = night([EXPIRED, MARKED], {
      9: { title: TITLE, body: EXPIRED },
    })

    assert.deepEqual(calls, [
      ['issue', 'edit', '9', '--body', `${EXPIRED}\n\n---\n\n${MARKED}`],
    ])
  })

  it('leaves the open ticket alone when it lists every mutant found', () => {
    const calls = night([EXPIRED], { 9: { title: TITLE, body: EXPIRED } })

    assert.deepEqual(calls, [])
  })

  it('does nothing when no mutant is found', () => {
    assert.deepEqual(night([]), [])
  })

  it('does nothing without a report, when the run failed before judging', () => {
    assert.deepEqual(night(null), [])
  })

  it('opens its own ticket for the mutants of the web, and does not add them to the one of the server', () => {
    const [create = [], ...others] = night(
      [EXPIRED],
      { 3: { title: TITLE, body: '' } },
      ['web'],
    )

    assert.deepEqual(create.slice(0, 4), [
      'issue',
      'create',
      '--title',
      WEB_TITLE,
    ])
    assert.deepEqual(others, [])
  })

  it('adds to the open ticket of the web only the mutants it does not list yet', () => {
    const calls = night(
      [EXPIRED, MARKED],
      { 9: { title: WEB_TITLE, body: EXPIRED } },
      ['web'],
    )

    assert.deepEqual(calls, [
      ['issue', 'edit', '9', '--body', `${EXPIRED}\n\n---\n\n${MARKED}`],
    ])
  })
})
