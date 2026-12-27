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

import { aliveIn, type Report } from './mutants-report.ts'

const REPORT = 'node_modules/.stryker-tmp/mutation.json'

const rest = process.argv.slice(2)
const report = rest[0] === '--report' ? rest[1] : undefined

const run = spawnSync('pnpm', ['exec', 'stryker', 'run'], {
  stdio: 'inherit',
})
if (run.status === null) process.exit(1)

const outcome = JSON.parse(readFileSync(REPORT, 'utf8')) as Report
const alive = aliveIn(outcome)

if (report !== undefined) writeFileSync(report, JSON.stringify(alive))

if (alive.length > 0) {
  console.error(
    `\nSobreviven ${String(alive.length)} mutantes del modelo de la web (docs/agents/guards/mutants.md, «Los mutantes»):\n`,
  )
  for (const mutant of alive) console.error(`${mutant}\n`)
  process.exitCode = 1
} else if (run.status !== 0) {
  // Stryker failed without a living mutant: its output says why.
  process.exitCode = run.status
}
