import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { READY, repository } from './helpers.ts'

describe('the record of a run', () => {
  it('writes down the ticket, the model, the duration, the cost and the times a hook stopped the session', () => {
    const repo = repository()
    repo.ticket(7, READY)

    repo.launch('7')

    const run = repo.finished(7)
    assert.equal(run.ticket, 7)
    assert.equal(run.kind, 'El más capaz')
    assert.equal(run.model, 'opus')
    assert.equal(run.durationMs, 1234)
    assert.equal(run.costUsd, 0.5)
    assert.equal(run.hookBlocks, 2)
    assert.equal(run.sessionId, 'session-1')
  })

  it('writes down that the CI passed at the first attempt', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(['pass', 'skipping'])

    repo.launch('7')

    assert.equal(repo.finished(7).ciGreenFirstTime, true)
  })

  it('writes down that the CI failed at the first attempt', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(['pass', 'fail'])

    repo.launch('7')

    assert.equal(repo.finished(7).ciGreenFirstTime, false)
  })

  it('leaves the CI empty when the session opened no PR', () => {
    const repo = repository()
    repo.ticket(7, READY)
    repo.checks(null)

    repo.launch('7')

    assert.equal(repo.finished(7).ciGreenFirstTime, null)
  })

  it('writes down whether the ticket went back to David', () => {
    const stuck = repository({ HAND_OVER: '7' })
    stuck.ticket(7, READY)
    const done = repository()
    done.ticket(7, READY)

    stuck.launch('7')
    done.launch('7')

    assert.equal(stuck.finished(7).returned, true)
    assert.equal(done.finished(7).returned, false)
  })
})
