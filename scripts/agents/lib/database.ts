// One PostgreSQL in Docker for the whole machine, with a database for each
// working copy.

import { spawnSync } from 'node:child_process'
import { sleep } from './sleep.ts'

const CONTAINER = 'backline-postgres'
const IMAGE = 'postgres:18'
const USER = 'postgres'
const PASSWORD = 'postgres'
const PORT = '5432'
const READY_ATTEMPTS = 30

function docker(...args: string[]): { ok: boolean; output: string } {
  const result = spawnSync('docker', args, { encoding: 'utf8' })
  return {
    ok: result.status === 0,
    output: `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`,
  }
}

export function databaseName(ticket: number): string {
  return `backline_ticket_${ticket}`
}

// Starts the instance if it is stopped, creates it if it is missing, and
// creates the database if it does not exist yet. Answers its URL.
export function ensureDatabase(name: string): string {
  if (!docker('start', CONTAINER).ok) {
    const created = docker(
      'run',
      '--detach',
      '--name',
      CONTAINER,
      '--env',
      `POSTGRES_PASSWORD=${PASSWORD}`,
      '--publish',
      `${PORT}:5432`,
      IMAGE,
    )
    if (!created.ok)
      throw new Error(`No se puede levantar PostgreSQL:\n${created.output}`)
  }
  let ready = false
  for (let attempt = 0; attempt < READY_ATTEMPTS && !ready; attempt++) {
    ready = docker('exec', CONTAINER, 'pg_isready', '--username', USER).ok
    if (!ready) sleep(1000)
  }
  if (!ready) throw new Error('PostgreSQL no contesta.')
  const created = docker(
    'exec',
    CONTAINER,
    'createdb',
    '--username',
    USER,
    name,
  )
  if (!created.ok && !created.output.includes('already exists'))
    throw new Error(
      `No se puede crear la base de datos ${name}:\n${created.output}`,
    )
  return `postgresql://${USER}:${PASSWORD}@localhost:${PORT}/${name}`
}
