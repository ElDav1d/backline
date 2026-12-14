import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { describe, it } from 'node:test'
import { environment, executable, readLines, runHook } from './helpers.ts'

const CLOUD = { CLAUDE_CODE_REMOTE: 'true' }

// A machine with a `docker` that answers only once `dockerd` has started.
// `dockerd` notes down that it was called.
function machine(dockerd: 'starts' | 'fails', running = false) {
  const bin = mkdtempSync(join(tmpdir(), 'backline-docker-'))
  process.on('exit', () => rmSync(bin, { recursive: true, force: true }))
  const up = JSON.stringify(join(bin, 'up'))
  const calls = join(bin, 'calls')
  executable(
    bin,
    'docker',
    `process.exit(require('node:fs').existsSync(${up}) ? 0 : 1)`,
  )
  executable(
    bin,
    'dockerd',
    `const fs = require('node:fs')
fs.appendFileSync(${JSON.stringify(calls)}, 'started\\n')
${dockerd === 'starts' ? `fs.writeFileSync(${up}, '')` : 'process.exit(1)'}`,
  )
  if (running) executable(bin, 'up', '')
  const run = (kind: Record<string, string>) => {
    const env = environment(kind)
    env.PATH = `${bin}${delimiter}${env.PATH}`
    return runHook('session-start.ts', {}, env)
  }
  return { run, starts: () => readLines(calls).length }
}

describe('when a session starts', () => {
  it('starts Docker in the cloud, and waits until it answers', () => {
    const { run, starts } = machine('starts')
    const result = run(CLOUD)
    assert.equal(result.status, 0)
    assert.doesNotMatch(result.stdout, /Docker/)
    assert.equal(starts(), 1)
  })

  it('leaves alone a Docker that already answers', () => {
    const { run, starts } = machine('starts', true)
    assert.equal(run(CLOUD).status, 0)
    assert.equal(starts(), 0)
  })

  it('does nothing outside the cloud', () => {
    const { run, starts } = machine('starts')
    const result = run({})
    assert.equal(result.status, 0)
    assert.equal(result.stdout, '')
    assert.equal(starts(), 0)
  })

  // The stop hook reads the ticket in the name of the branch, and a cloud
  // session starts on a branch that does not say it.
  it('tells a cloud session how the branch of a ticket is named', () => {
    const { run } = machine('starts', true)
    assert.match(run(CLOUD).stdout, /ticket\/<número>-<resumen>/)
  })

  it('tells the session when Docker does not start', () => {
    const { run } = machine('fails')
    const result = run(CLOUD)
    assert.equal(result.status, 0)
    assert.match(result.stdout, /Docker no ha arrancado/)
  })
})
