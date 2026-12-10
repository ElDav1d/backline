import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export function readInput() {
  return JSON.parse(readFileSync(0, 'utf8'))
}

// What a hook remembers between two runs of the same session.
export function sessionState(sessionId, name) {
  const directory = join(tmpdir(), 'backline-guards')
  const file = join(directory, `${sessionId}.${name}.json`)
  return {
    read() {
      try {
        return JSON.parse(readFileSync(file, 'utf8'))
      } catch {
        return {}
      }
    },
    write(state) {
      mkdirSync(directory, { recursive: true })
      writeFileSync(file, JSON.stringify(state))
    },
  }
}
