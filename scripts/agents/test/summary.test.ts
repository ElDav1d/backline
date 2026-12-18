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
        '- Frenos de los hooks, por hook y motivo: ninguno',
        '',
        'Semana del 2026-12-14',
        '- PR verdes a la primera: 1 de 1',
        '- Tickets que vuelven a David: 0 de 1',
        '- Coste por ticket de cada tipo: El intermedio, 1.00 $ (1 tickets)',
        '- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: #4, 1/0/0',
        '- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: bloqueantes 0/0/1, —; hay que arreglar 0/0/0, —; detalles 0/0/0, —',
        '- Frenos de los hooks, por hook y motivo: ninguno',
        '',
        'Por tipo de ticket y modelo',
        '- Hoja, opus (high): 5 ejecuciones, coste medio 1.90 $, duración media sin dato, PR verdes a la primera 3 de 4, tickets con agent-stuck 1, frenos de los hooks por ejecución 0.0',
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
        '- Frenos de los hooks, por hook y motivo: ninguno',
        '',
        'Por tipo de ticket y modelo',
        '- Hoja, opus (high): 1 ejecución (menos de 3 ejecuciones: no te fíes de la media), coste medio 6.00 $, duración media sin dato, PR verdes a la primera 1 de 1, tickets con agent-stuck 0, frenos de los hooks por ejecución 0.0',
        '',
      ].join('\n'),
    )
  })

  it('groups the times a hook stopped a session by hook and by reason, with how many of each', () => {
    const repo = repository()
    const run = { startedAt: '2026-12-08T10:00:00.000Z', endedAt: ENDED }
    const secret = {
      hook: 'pre-tool-use',
      step: 2,
      denied: '.env',
      reason: 'No se leen secretos.',
    } as const
    repo.record({
      ...run,
      ticket: 1,
      blocks: [
        secret,
        { ...secret, step: 5 },
        { hook: 'stop', step: 9, reason: 'No puedes terminar todavía.' },
      ],
    })
    repo.record({ ...run, ticket: 2, blocks: [{ ...secret, step: 1 }] })
    repo.record({ ...run, ticket: 3, hookBlocks: 4 })

    assert.match(
      repo.summary(),
      /- Frenos de los hooks, por hook y motivo: pre-tool-use, «No se leen secretos\.», 3; stop, «No puedes terminar todavía\.», 1; 4 sin motivo conocido \(registros anteriores\)\n/,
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

  it('compares the models of each ticket type, with the rounds added to their ticket', () => {
    const repo = repository()
    const base = { endedAt: ENDED, returned: false, ciGreenFirstTime: true }
    const hoja = { title: 'Hoja: algo', model: 'opus', effort: 'high' }
    const entorno = {
      title: 'Entorno: algo',
      model: 'sonnet',
      effort: 'medium',
    }
    // Three runs of Hoja with opus: one red, one stuck, one with a round.
    repo.record({
      ...base,
      ...hoja,
      ticket: 1,
      startedAt: '2026-12-08T10:00:00.000Z',
      costUsd: 4,
      durationMs: 600_000,
      hookBlocks: 2,
      ciGreenFirstTime: false,
    })
    repo.record({
      ...base,
      ...hoja,
      ticket: 2,
      startedAt: '2026-12-08T11:00:00.000Z',
      costUsd: 2,
      durationMs: 600_000,
      hookBlocks: 0,
      returned: true,
    })
    repo.record({
      ...base,
      ...hoja,
      ticket: 3,
      startedAt: '2026-12-08T12:00:00.000Z',
      costUsd: 3,
      durationMs: 1_200_000,
      hookBlocks: 1,
    })
    repo.record({
      ...base,
      ...hoja,
      ticket: 3,
      round: 1,
      startedAt: '2026-12-09T12:00:00.000Z',
      costUsd: 1,
      durationMs: 600_000,
      hookBlocks: 1,
    })
    // Hoja with sonnet and Entorno with sonnet: one run each.
    repo.record({
      ...base,
      title: 'Hoja: otro',
      model: 'sonnet',
      effort: 'medium',
      ticket: 4,
      startedAt: '2026-12-08T13:00:00.000Z',
      costUsd: 1,
      durationMs: 300_000,
      hookBlocks: 0,
    })
    repo.record({
      ...base,
      ...entorno,
      ticket: 5,
      startedAt: '2026-12-08T14:00:00.000Z',
      costUsd: 0.5,
      durationMs: 120_000,
      hookBlocks: 0,
    })

    const [, section = ''] = repo
      .summary()
      .split('\n\nPor tipo de ticket y modelo\n')

    assert.equal(
      section,
      [
        '- Entorno, sonnet (medium): 1 ejecución (menos de 3 ejecuciones: no te fíes de la media), coste medio 0.50 $, duración media 2.0 min, PR verdes a la primera 1 de 1, tickets con agent-stuck 0, frenos de los hooks por ejecución 0.0',
        '- Hoja, opus (high): 3 ejecuciones, coste medio 3.33 $, duración media 16.7 min, PR verdes a la primera 2 de 3, tickets con agent-stuck 1, frenos de los hooks por ejecución 1.3',
        '- Hoja, sonnet (medium): 1 ejecución (menos de 3 ejecuciones: no te fíes de la media), coste medio 1.00 $, duración media 5.0 min, PR verdes a la primera 1 de 1, tickets con agent-stuck 0, frenos de los hooks por ejecución 0.0',
        '',
      ].join('\n'),
    )
  })

  it('leaves a run without cost or duration out of those means', () => {
    const repo = repository()
    const base = {
      endedAt: ENDED,
      returned: false,
      ciGreenFirstTime: true,
      title: 'Hoja: algo',
    }
    repo.record({
      ...base,
      ticket: 1,
      startedAt: '2026-12-08T10:00:00.000Z',
      costUsd: 4,
      durationMs: 600_000,
    })
    repo.record({
      ...base,
      ticket: 2,
      startedAt: '2026-12-08T11:00:00.000Z',
      costUsd: null,
      durationMs: null,
    })
    repo.record({
      ...base,
      ticket: 3,
      startedAt: '2026-12-08T12:00:00.000Z',
      costUsd: 2,
    })
    repo.record({
      ...base,
      title: 'Entorno: algo',
      ticket: 4,
      startedAt: '2026-12-08T13:00:00.000Z',
      costUsd: null,
      durationMs: null,
    })

    const [, section = ''] = repo
      .summary()
      .split('\n\nPor tipo de ticket y modelo\n')

    assert.match(
      section,
      /Entorno, opus \(high\): 1 ejecución .*, coste medio sin dato, duración media sin dato,/,
    )
    assert.match(
      section,
      /Hoja, opus \(high\): 3 ejecuciones, coste medio 3\.00 \$, duración media 10\.0 min,/,
    )
  })
})
