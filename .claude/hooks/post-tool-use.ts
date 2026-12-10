// After an agent edits a file: format and lint for that file. It reports only
// the problems that were not there after the previous edit of the same file.

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { locate, type Located } from './lib/git.ts'
import { readInput, sessionState } from './lib/input.ts'
import { problemsOf, ToolFailure, type Problem } from './lib/lint.ts'

// The keys of the problems each file had after its last edit, by file.
type ReportedProblems = Record<string, string[]>

function problemsOrExit(located: Located): Problem[] {
  try {
    return problemsOf(located.root, located.path)
  } catch (error) {
    if (!(error instanceof ToolFailure)) throw error
    process.stderr.write(
      `No se ha podido comprobar el formato ni el lint de \`${located.path}\`. ${error.message}\nSi faltan las dependencias, instálalas con \`pnpm install\` en la raíz.\n`,
    )
    process.exit(2)
  }
}

const input = readInput()
const target = input.tool_input?.file_path
const file = target ? resolve(input.cwd, target) : null
const located = file && existsSync(file) ? locate(file) : null
if (!file || !located) process.exit(0)

const problems = problemsOrExit(located)
const state = sessionState<ReportedProblems>(input.session_id, 'lint')
const reported = state.read() ?? {}
const known = reported[file] ?? []
const fresh = problems.filter((problem) => !known.includes(problem.key))
state.write({ ...reported, [file]: problems.map((problem) => problem.key) })

if (fresh.length > 0) {
  const list = fresh.map((problem) => `- ${problem.text}`).join('\n')
  process.stderr.write(
    `Problemas nuevos de formato o de lint en \`${located.path}\`:\n${list}\n`,
  )
  process.exit(2)
}
