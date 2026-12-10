// After an agent edits a file: format and lint for that file. It reports only
// the problems that were not there after the previous edit of the same file.

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { locate } from './lib/git.mjs'
import { readInput, sessionState } from './lib/input.mjs'
import { problemsOf, ToolFailure } from './lib/lint.mjs'

const input = readInput()
const target = input.tool_input?.file_path
const file = target ? resolve(input.cwd, target) : null
const located = file && existsSync(file) ? locate(file) : null
if (!located) process.exit(0)

let problems
try {
  problems = problemsOf(located.root, located.path)
} catch (error) {
  if (!(error instanceof ToolFailure)) throw error
  process.stderr.write(
    `No se ha podido comprobar el formato ni el lint de \`${located.path}\`. ${error.message}\nSi faltan las dependencias, instálalas con \`pnpm install\` en la raíz.\n`,
  )
  process.exit(2)
}

const state = sessionState(input.session_id, 'lint')
const seen = state.read()
const known = seen[file] ?? []
const fresh = problems.filter((problem) => !known.includes(problem.key))
state.write({ ...seen, [file]: problems.map((problem) => problem.key) })

if (fresh.length > 0) {
  const list = fresh.map((problem) => `- ${problem.text}`).join('\n')
  process.stderr.write(
    `Problemas nuevos de formato o de lint en \`${located.path}\`:\n${list}\n`,
  )
  process.exit(2)
}
