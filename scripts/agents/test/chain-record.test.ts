import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { finding, NOTHING_FOUND } from './helpers.ts'
import { FAILS, option, phasesOf, ready, run, WORKS } from './chain-helpers.ts'

const ALL = ['Decidir', 'Construir', 'Verificar', 'Cerrar']

describe('the round that fixes what the verification finds', () => {
  it('resumes the agent that built, once, and verifies the new commit', () => {
    const repo = ready({ verify: [FAILS, WORKS] })

    run(repo)

    const sessions = repo.sessions()
    assert.deepEqual(phasesOf(sessions), [
      'Decidir',
      'Construir',
      'Verificar',
      'resume',
      'Verificar',
      'Cerrar',
    ])
    assert.equal(
      option(sessions[3], '--resume'),
      option(sessions[1], '--session-id'),
    )
    assert.match(option(sessions[3], '-p') ?? '', /issues\/comments\/900 /)
    assert.notEqual(sessions[4]?.head, sessions[2]?.head)
    assert.match(repo.comments()[0] ?? '', /must-fix=1 -->/)
  })

  it('gives no second round: what still fails goes on top of the PR', () => {
    const repo = ready({ verify: [FAILS, FAILS] })

    run(repo)

    assert.equal(
      phasesOf(repo.sessions()).filter((name) => name === 'resume').length,
      1,
    )
    assert.match(
      repo.prNow()?.body ?? '',
      /Antes de fusionar:\*\*\n\n- \*\*La verificación deja 1 fallo sin arreglar: https:\/\/example\.test\/comment-901\*\*/,
    )
  })

  it('keeps the external review of the construction and its round, with «Decidir» already written down', () => {
    const repo = ready()
    repo.review({ ...NOTHING_FOUND, findings: [finding('bloqueante')] })

    run(repo)

    assert.deepEqual(phasesOf(repo.sessions()), [
      'Decidir',
      'Construir',
      'resume',
      'Verificar',
      'Cerrar',
    ])
    const launch = repo.runs().find((it) => it.phase === 'build' && !it.round)
    assert.deepEqual(launch?.review, { blocking: 1, mustFix: 0, details: 0 })
    // «Cerrar» reads it, to say what it asked for and is still not fixed.
    assert.match(
      option(repo.sessions().at(-1), '-p') ?? '',
      /pulls\/70\/reviews\/55 /,
    )
  })
})

describe('the expert skills of the phases', () => {
  const folder = mkdtempSync(join(tmpdir(), 'backline-skills-'))
  for (const name of ['ui', 'architecture']) {
    mkdirSync(join(folder, name))
    writeFileSync(join(folder, name, 'SKILL.md'), 'Criterio.')
  }

  it('loads them for «Decidir» and «Verificar», orders to invoke them and says which were', () => {
    const repo = ready(
      {},
      {
        BACKLINE_REVIEW_SKILLS: `${folder}/ui:${folder}/architecture:${folder}/gone`,
      },
    )

    const { output } = repo.phases('7')
    repo.chained(7)

    assert.match(output, /Cadena sin la skill de .*gone: no tiene SKILL\.md/)
    const sessions = repo.sessions()
    assert.deepEqual(
      sessions.map(({ skills }) => skills),
      [['architecture', 'ui'], [], ['architecture', 'ui'], []],
    )
    for (const index of [0, 2]) {
      assert.match(
        option(sessions[index], '-p') ?? '',
        /Invocarlas es obligatorio/,
      )
      assert.equal(
        existsSync(option(sessions[index], '--plugin-dir') ?? ''),
        false,
      )
      assert.equal(option(sessions[index], '--setting-sources'), 'project')
    }
    assert.match(
      repo.ticketNow(7).body,
      /Skills de expertos invocadas:\*\* `ui`\./,
    )
    assert.match(
      repo.comments()[0] ?? '',
      /Skills de expertos invocadas:\*\* `ui`\./,
    )
    const [decide] = repo.runs()
    assert.deepEqual(decide?.experts, ['ui', 'architecture'])
    assert.match(decide?.expertsMissing?.[0] ?? '', /gone/)
  })

  it('goes on without them, saying so when it starts and in the record', () => {
    const repo = ready()

    const { output } = repo.phases('7')
    repo.chained(7)

    assert.match(output, /Cadena sin expertos/)
    assert.match(repo.runs()[0]?.expertsMissing?.[0] ?? '', /sin expertos/)
    assert.deepEqual(phasesOf(repo.sessions()), ALL)
  })
})

describe('the record of the phases', () => {
  it('writes each one down with its cost and the most context it reached, and sums them in the ticket', () => {
    const repo = ready()

    run(repo)

    assert.deepEqual(
      repo.runs().map(({ phase, costUsd, maxContext, kind }) => ({
        phase,
        costUsd,
        maxContext,
        kind,
      })),
      ['decide', 'build', 'verify', 'close'].map((phase) => ({
        phase,
        costUsd: 0.5,
        maxContext: 500,
        kind: 'El más capaz',
      })),
    )
    const summary = repo.summary()
    assert.match(summary, /El más capaz, 2\.00 \$ \(1 tickets\)/)
    assert.match(summary, /PR verdes a la primera: 1 de 1/)
    assert.match(
      summary,
      /Máximo de contexto por fase: Decidir, 500 tokens \(#7\); Construir, 500 tokens \(#7\); Verificar, 500 tokens \(#7\); Cerrar, 500 tokens \(#7\)/,
    )
    assert.match(summary, /1 ejecución .*coste medio 2\.00 \$/)
  })

  it('leaves `pnpm agents:resume` resuming the session that built, not the one that verified', () => {
    const repo = ready()
    run(repo)

    repo.resume('7')
    repo.settled(7, 1)

    assert.equal(
      option(repo.sessions().at(-1), '--resume'),
      option(repo.sessions()[1], '--session-id'),
    )
  })
})
