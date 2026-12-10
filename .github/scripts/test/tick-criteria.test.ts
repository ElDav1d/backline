import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { workingCopy } from '../../../.claude/hooks/test/helpers.ts'
import { github, runScript, type Call } from './helpers.ts'

const CREATES = 'Una hoja se crea con su fecha y su sala'
const OPENS = 'La hoja se abre por su enlace, sin identificarse'
const LISTS = 'La hoja sale en la lista de conciertos'
const TICKET = [
  '## Criterios de aceptación',
  '',
  `- [ ] ${CREATES}`,
  `- [ ] ${OPENS}`,
  `- [x] ${LISTS}`,
  '',
  '## Notas',
].join('\n')

// What the CI asks GitHub to do when pull request 12 is merged with that
// description, and ticket 7 has that body.
function merged(description: string, ticket = TICKET): Call[] {
  const root = workingCopy()
  const gitHub = github(root, { 7: { body: ticket } })
  const result = runScript('tick-criteria.ts', root, ['12'], {
    ...gitHub.env,
    PR_BODY: description,
  })
  assert.equal(result.status, 0, result.stdout)
  return gitHub.calls().filter(([, action]) => action !== 'view')
}

describe('when a pull request is merged', () => {
  for (const link of ['Closes #7', 'Part of #7']) {
    it(`ticks in the ticket the criteria it brings ticked, with ${link}`, () => {
      const calls = merged(`${link}\n\n- [x] ${CREATES}\n- [ ] ${OPENS}\n`)

      assert.deepEqual(calls, [
        ['issue', 'edit', '7', '--body', TICKET.replace(`[ ] ${CREATES}`, `[x] ${CREATES}`)],
      ])
    })
  }

  it('lists in a comment the ticked ones that match no criterion, and does not tick them', () => {
    const reworded = 'La hoja se abre por su enlace'

    const calls = merged(`Closes #7\n\n- [x] ${reworded}\n`)

    const [comment = [], ...others] = calls
    assert.deepEqual(comment.slice(0, 4), ['pr', 'comment', '12', '--body'])
    assert.match(comment[4] ?? '', /no coinciden letra por letra/)
    assert.match(comment[4] ?? '', new RegExp(`^- ${reworded}$`, 'm'))
    assert.deepEqual(others, [])
  })

  it('leaves alone a criterion the ticket already has ticked', () => {
    const calls = merged(`Closes #7\n\n- [x] ${LISTS}\n`)

    assert.deepEqual(calls, [])
  })

  it('ticks a ticket whose lines end as GitHub writes them from the browser', () => {
    const fromTheBrowser = TICKET.replaceAll('\n', '\r\n')

    const calls = merged(`Closes #7\r\n\r\n- [x] ${OPENS}\r\n`, fromTheBrowser)

    assert.deepEqual(calls, [
      ['issue', 'edit', '7', '--body', fromTheBrowser.replace(`[ ] ${OPENS}`, `[x] ${OPENS}`)],
    ])
  })

  it('does nothing when it links no ticket', () => {
    const calls = merged(`- [x] ${CREATES}\n`)

    assert.deepEqual(calls, [])
  })
})
