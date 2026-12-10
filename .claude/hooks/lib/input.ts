import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// What Claude Code hands a hook on its standard input. Only the fields these
// hooks read.
export interface HookInput {
  session_id: string
  cwd: string
  tool_name?: string
  tool_input?: ToolInput
}

export interface ToolInput {
  command?: string
  file_path?: string
  notebook_path?: string
}

// What a hook remembers between two runs of the same session. It reads null
// until the first write.
export interface SessionState<State> {
  read(): State | null
  write(state: State): void
}

export function readInput(): HookInput {
  return JSON.parse(readFileSync(0, 'utf8')) as HookInput
}

export function sessionState<State>(
  sessionId: string,
  name: string,
): SessionState<State> {
  const directory = join(tmpdir(), 'backline-guards')
  const file = join(directory, `${sessionId}.${name}.json`)
  return {
    read() {
      try {
        return JSON.parse(readFileSync(file, 'utf8')) as State
      } catch {
        return null
      }
    },
    write(state) {
      mkdirSync(directory, { recursive: true })
      writeFileSync(file, JSON.stringify(state))
    },
  }
}
