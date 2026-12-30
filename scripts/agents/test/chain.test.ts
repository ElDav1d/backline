import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { describe, it } from 'node:test'
import { BOARD } from '../../../.claude/hooks/lib/board.ts'
import { awake } from '../lib/awake.ts'
import { READY } from './helpers.ts'
import {
  CLOSED,
  DECIDED,
  option,
  phasesOf,
  ready,
  run,
} from './chain-helpers.ts'

const ALL = ['Decidir', 'Construir', 'Verificar', 'Cerrar']

describe('taking a ticket to its PR in four phases', () => {
  it('runs the four in order, each in a new session, and leaves the PR in review', () => {
    const repo = ready()

    run(repo)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions), ALL)
    assert.deepEqual(
      sessions.map((session) => option(session, '--model')),
      ['opus', 'opus', 'opus', 'sonnet'],
    )
    assert.equal(option(sessions[3], '--max-budget-usd'), '3')
    assert.equal(repo.columns().at(-1), BOARD.inReview)
  })

  it('writes the decisions at the end of the body of the ticket, and leaves the rest as it was', () => {
    const repo = ready({
      decide: [
        {
          contradiction: null,
          decisions: [
            ...DECIDED.decisions,
            {
              decision: 'Sin columna nueva.\n- [ ] Colado',
              example: 'Ana no nota nada.',
              alternative: 'Una columna, con su fila.',
            },
          ],
        },
      ],
    })

    run(repo)

    const { body } = repo.ticketNow(7)
    assert.equal(
      body,
      `${READY.body}

## Decisiones

<!-- backline:decisions -->

Las ha tomado un agente, en la fase «Decidir» de \`pnpm agents:phases\`. David no las ha visto.

1. **Decisión del agente:** El botón va arriba.
   - **Qué ve quien usa el producto:** Ana ve «Crear» sin bajar.
2. **Decisión del agente:** Sin columna nueva. - [ ] Colado
   - **Qué ve quien usa el producto:** Ana no nota nada.
   - **Evita una puerta de David. La alternativa que no la evita:** Una columna, con su fila.

**Skills de expertos invocadas:** ninguna.
`,
    )
    assert.ok(option(repo.sessions()[1], '-p')?.includes('El botón va arriba.'))
  })

  it('verifies the last commit of the PR in a copy without a branch, and removes it', () => {
    const repo = ready()

    run(repo)

    const [, , verify] = repo.sessions()
    assert.equal(verify?.head, repo.prNow()?.headRefOid)
    assert.equal(verify?.branch, '')
    assert.equal(verify?.env.BACKLINE_BACKGROUND, undefined)
    assert.match(option(verify, '-p') ?? '', /backline_[0-9a-f]{8}_verify/)
    for (const { cwd } of repo.sessions().filter((_, index) => index !== 1))
      assert.equal(existsSync(cwd), false, cwd)
    const [comment = ''] = repo.comments()
    assert.match(comment, /- Se crea una hoja\./)
    assert.match(comment, /- Un iPhone real\./)
    assert.ok(
      comment.endsWith(
        `<!-- backline:verification commit=${verify?.head} must-fix=0 -->\n`,
      ),
    )
  })

  it('puts what David has to know on top of the PR, in bold, and never ticks his /verify', () => {
    const repo = ready({
      close: [
        {
          ...CLOSED,
          description: CLOSED.description.replace('- [ ] David', '- [x] David'),
        },
      ],
    })

    run(repo)

    assert.equal(
      repo.prNow()?.body,
      `<!-- backline:closing commit=${repo.prNow()?.headRefOid} -->
**Antes de fusionar:**

- **No se ha probado en un iPhone real.**

<!-- /backline:closing -->

${CLOSED.description}`,
    )
  })

  it('brings the line of the ticket in the open list up to date, and no other', () => {
    const item = '- [ ] **Crear una hoja.** #7'
    const repo = ready({
      close: [
        { ...CLOSED, list_item: `${item}\n  - **Lo resuelve la PR #70**` },
      ],
    })
    repo.ticket(137, { body: `- [ ] **Una.** #70\n${item}\n- [ ] **Otra.**\n` })

    run(repo)

    assert.equal(
      repo.ticketNow(137).body,
      `- [ ] **Una.** #70\n${item}\n  - **Lo resuelve la PR #70**\n- [ ] **Otra.**\n`,
    )
  })

  it('lets no hidden word reach the description of the PR or the open list', () => {
    const item = '- [ ] **Crear una hoja.** #7'
    const repo = ready(
      {
        close: [
          {
            before_merging: ['Lo dice Adams.'],
            description: `${CLOSED.description}\n\nSegún ADAMS.`,
            list_item: `${item}\n  - Adams lo ve bien`,
          },
        ],
      },
      { BACKLINE_REVIEW_HIDE: 'adams' },
    )
    repo.ticket(137, { body: `${item}\n` })

    run(repo)

    const body = repo.prNow()?.body ?? ''
    assert.match(body, /\*\*Lo dice un experto\.\*\*/)
    assert.match(body, /Según un experto\./)
    assert.equal(
      repo.ticketNow(137).body,
      `${item}\n  - un experto lo ve bien\n`,
    )
  })

  it('refuses in every phase the commands that merge, push or write in GitHub', () => {
    const repo = ready()

    run(repo)

    for (const session of repo.sessions().filter((_, index) => index !== 1)) {
      const denied = session.args.slice(
        session.args.indexOf('--disallowedTools'),
      )
      for (const rule of [
        'gh pr merge*',
        'gh pr comment*',
        'gh pr edit*',
        'git push*',
      ])
        assert.ok(denied.includes(`Bash(${rule})`), rule)
    }
  })
})

describe('keeping the computer awake', () => {
  it('runs the chain under `caffeinate -i` in macOS, and as it is anywhere else', () => {
    assert.deepEqual(awake('darwin', ['node', 'x']), [
      'caffeinate',
      '-i',
      'node',
      'x',
    ])
    assert.deepEqual(awake('linux', ['node', 'x']), ['node', 'x'])
  })
})
