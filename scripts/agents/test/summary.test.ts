import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { finding, repository } from './helpers.ts'

const ENDED = '2026-12-09T12:00:00.000Z'

describe('the weekly summary of the record', () => {
  it('gives the three numbers of each week', () => {
    const repo = repository()
    const week = { startedAt: '2026-12-08T10:00:00.000Z', endedAt: ENDED }
    repo.record({
      ...week,
      ticket: 1,
      kind: 'El más capaz',
      costUsd: 4,
      ciGreenFirstTime: true,
      returned: false,
      review: { blocking: 0, mustFix: 2, details: 1 },
    })
    repo.record({
      ...week,
      ticket: 2,
      kind: 'El más capaz',
      costUsd: 2,
      ciGreenFirstTime: false,
      returned: false,
    })
    repo.record({
      ...week,
      ticket: 2,
      kind: 'El más capaz',
      costUsd: 1,
      ciGreenFirstTime: null,
      returned: true,
      startedAt: '2026-12-09T10:00:00.000Z',
    })
    repo.record({
      ...week,
      ticket: 3,
      kind: 'El intermedio',
      costUsd: 1.5,
      ciGreenFirstTime: true,
      returned: false,
      review: 'no report',
    })
    repo.record({
      ticket: 4,
      startedAt: '2026-12-15T09:00:00.000Z',
      endedAt: '2026-12-15T10:00:00.000Z',
      kind: 'El intermedio',
      costUsd: 1,
      ciGreenFirstTime: true,
      returned: false,
      review: { blocking: 1, mustFix: 0, details: 0 },
    })

    const summary = repo.summary()

    assert.equal(
      summary,
      [
        'Semana del 2026-12-07',
        '- PR verdes a la primera: 2 de 3',
        '- Tickets que vuelven a David: 1 de 3',
        '- Coste por ticket de cada tipo: El intermedio, 1.50 $ (1 tickets); El más capaz, 3.50 $ (2 tickets)',
        '- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: #1, 0/2/1; #2, sin revisión; #3, sin revisión',
        '- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: bloqueantes 0/0/0, —; hay que arreglar 0/0/2, —; detalles 0/0/1, —',
        '',
        'Semana del 2026-12-14',
        '- PR verdes a la primera: 1 de 1',
        '- Tickets que vuelven a David: 0 de 1',
        '- Coste por ticket de cada tipo: El intermedio, 1.00 $ (1 tickets)',
        '- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: #4, 1/0/0',
        '- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: bloqueantes 0/0/1, —; hay que arreglar 0/0/0, —; detalles 0/0/0, —',
        '',
      ].join('\n'),
    )
  })

  it('counts every round in the cost of its ticket, and leaves the CI of the rounds out', () => {
    const repo = repository()
    const launch = {
      ticket: 1,
      startedAt: '2026-12-08T10:00:00.000Z',
      endedAt: ENDED,
      returned: false,
    }
    repo.record({
      ...launch,
      costUsd: 4,
      ciGreenFirstTime: true,
      review: { blocking: 1, mustFix: 1, details: 0 },
    })
    for (const [round, startedAt] of [
      [1, '2026-12-09T10:00:00.000Z'],
      [2, '2026-12-15T10:00:00.000Z'],
    ] as const)
      repo.record({
        ...launch,
        round,
        startedAt,
        costUsd: 1,
        ciGreenFirstTime: false,
      })

    assert.equal(
      repo.summary(),
      [
        'Semana del 2026-12-07',
        '- PR verdes a la primera: 1 de 1',
        '- Tickets que vuelven a David: 0 de 1',
        '- Coste por ticket de cada tipo: El más capaz, 6.00 $ (1 tickets)',
        '- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: #1, 1/1/0',
        '- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: bloqueantes 0/0/1, —; hay que arreglar 0/0/1, —; detalles 0/0/0, —',
        '',
      ].join('\n'),
    )
  })

  it('leaves out the runs that have not ended', () => {
    const repo = repository()
    repo.record({
      ticket: 1,
      startedAt: '2026-12-08T10:00:00.000Z',
      pid: process.pid,
    })

    assert.equal(
      repo.summary(),
      'El registro no tiene ninguna ejecución terminada.\n',
    )
  })

  it('sums how many findings David marked real or false, and leaves the rest not judged', () => {
    const repo = repository()
    repo.record({
      ticket: 1,
      startedAt: '2026-12-08T10:00:00.000Z',
      endedAt: ENDED,
      returned: false,
      review: { blocking: 1, mustFix: 2, details: 0 },
    })
    repo.review({
      report: 'Tres hallazgos.',
      findings: [
        finding('bloqueante'),
        finding('hay que arreglarlo'),
        finding('hay que arreglarlo'),
      ],
    })
    repo.discussion([
      { login: 'ElDav1d', body: 'Gracias.\nreal 1\nfalso: 2' },
      // Anyone can comment on a public repository: only David's marks count.
      { login: 'someone', body: 'real 3\nfalso 1' },
    ])

    const line = repo
      .summary()
      .split('\n')
      .find((text) => text.startsWith('- Precisión'))

    assert.equal(
      line,
      '- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: bloqueantes 1/0/0, 100 %; hay que arreglar 0/1/1, 0 %; detalles 0/0/0, —',
    )
  })
})
