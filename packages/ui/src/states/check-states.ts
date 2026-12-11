// Runs the comparison of `states.ts` over the repository:
// `pnpm --filter ui check:states`.
import { globSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { compareStates, readSheet, readStories } from './states.ts'

const root = fileURLToPath(new URL('../../../../', import.meta.url))
// The sheets of the contract photo, and the one of the example component,
// which is not part of it.
const SHEETS = ['contract-photo/*/*.md', 'packages/ui/src/example/*.md']
const STORIES = 'packages/ui/src/**/*.stories.tsx'

const read = (file: string): string => readFileSync(`${root}${file}`, 'utf8')
const sheets = globSync(SHEETS, { cwd: root })
  .sort()
  .flatMap((file) => readSheet(read(file)) ?? [])
const stories = globSync(STORIES, { cwd: root })
  .sort()
  .flatMap((file) => readStories(file, read(file)))
const { unknown, pending } = compareStates(sheets, stories)

if (pending.length > 0) {
  console.log('Estados de una ficha sin historia todavía (no es un fallo):')
  for (const { component, states } of pending)
    console.log(`  ${component}: ${states.join(', ')}`)
}

if (unknown.length > 0) {
  console.error('Historias sin su estado en una ficha:')
  for (const { component, name } of unknown)
    console.error(`  ${component}: ${name}`)
  process.exitCode = 1
}
