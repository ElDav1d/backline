// Launches the mutants of the model of the web, the `model/` folders of
// `src/features/`, against the tests of the web, and says which survive. It
// is the only way they are launched: `pnpm mutants:web` from the root.
//
// A mutant is alive when it survives or no test runs it. The ones the types
// reject are dead, as are the ones that time out.
//
// Usage, from the web's folder:
//   node mutants.ts [--report <file>]
//
// `--report` writes the living ones to a JSON file, a list of texts, for the
// ticket of the night to read.

import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

interface Position {
  line: number
  column: number
}

interface Mutant {
  status: string
  mutatorName: string
  replacement?: string
  location: { start: Position; end: Position }
}

interface Report {
  files: Record<string, { source: string; mutants: Mutant[] }>
}

const REPORT = 'node_modules/.stryker-tmp/mutation.json'
const ALIVE = new Set(['Survived', 'NoCoverage'])

// The line of the mutant before and after, as the ticket shows it.
function describe(file: string, source: string, mutant: Mutant): string {
  const { start, end } = mutant.location
  const lines = source.split('\n')
  const before = lines[start.line - 1] ?? ''
  const stop = end.line === start.line ? end.column - 1 : before.length
  const after =
    before.slice(0, start.column - 1) +
    (mutant.replacement ?? '') +
    before.slice(stop) +
    (end.line === start.line ? '' : ' …')
  const name = `\`${file}:${String(start.line)}\` (${mutant.mutatorName})`
  return `${name}\n\n\`\`\`diff\n- ${before.trim()}\n+ ${after.trim()}\n\`\`\``
}

const rest = process.argv.slice(2)
const report = rest[0] === '--report' ? rest[1] : undefined

const run = spawnSync('pnpm', ['exec', 'stryker', 'run'], {
  stdio: 'inherit',
})
if (run.status === null) process.exit(1)

const outcome = JSON.parse(readFileSync(REPORT, 'utf8')) as Report
const alive = Object.entries(outcome.files).flatMap(
  ([file, { source, mutants }]) =>
    mutants
      .filter(({ status }) => ALIVE.has(status))
      .map((mutant) => describe(file, source, mutant)),
)

if (report !== undefined) writeFileSync(report, JSON.stringify(alive))

if (alive.length > 0) {
  console.error(
    `\nSobreviven ${String(alive.length)} mutantes del modelo de la web (docs/agents/guards.md, «Los mutantes»):\n`,
  )
  for (const mutant of alive) console.error(`${mutant}\n`)
  process.exitCode = 1
} else if (run.status !== 0) {
  // Stryker failed without a living mutant: its output says why.
  process.exitCode = run.status
}
