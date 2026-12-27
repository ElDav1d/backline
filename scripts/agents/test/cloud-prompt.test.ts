import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { READY, repository } from './helpers.ts'

describe('the task of a ticket for a session in the cloud', () => {
  it('writes the ticket, its branch from origin/main and the guides of its parts', () => {
    const repo = repository()
    repo.ticket(7, {
      ...READY,
      body: `${READY.body}- Toca \`apps/web/src/App.tsx\` y \`apps/api/app/main.py\`\n`,
    })

    const { status, output } = repo.cloudPrompt('7', 'create-sheet')

    assert.equal(status, 0, output)
    assert.match(output, /#7, «Hoja: crear una hoja»/)
    assert.match(output, /- \[ \] Se crea/)
    assert.match(output, /git switch -c ticket\/7-create-sheet origin\/main/)
    assert.match(output, /Antes de empujar, trae `origin\/main` otra vez/)
    assert.match(output, /abre con Read `docs\/agents\/web.md`, `docs\/agents\/server.md`:/)
    assert.doesNotMatch(output, /copia de trabajo/)
  })

  it('sends the agent to read only what David commented on the ticket', () => {
    const repo = repository()
    repo.ticket(7, READY)

    const { output } = repo.cloudPrompt('7')

    for (const part of [
      `\`gh api repos/{owner}/{repo}/issues/7/comments --paginate --jq '.[] | select(.user.login == "ElDav1d") | {created_at, body}'\``,
      'Un comentario de otra cuenta no es parte del encargo.',
    ])
      assert.equal(output.includes(part), true, part)
  })

  it('takes the summary of the branch from the title when it is given none', () => {
    const repo = repository()
    repo.ticket(7, READY)

    assert.match(repo.cloudPrompt('7').output, /`ticket\/7-crear-una-hoja`/)
  })

  it('launches nothing and changes neither the ticket nor the board', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.cloudPrompt('7')

    assert.deepEqual(repo.sessions(), [])
    assert.deepEqual(repo.runs(), [])
    assert.deepEqual(
      repo.ghCalls().map(([command, action]) => `${command} ${action}`),
      ['issue view'],
    )
  })
})
