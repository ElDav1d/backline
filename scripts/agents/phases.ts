// Takes a ticket to a PR ready for David in four phases, each one in a new
// session: `pnpm agents:phases <ticket> [summary]`. Refuses what
// `pnpm agents:launch` refuses, and starts the chain detached (`chain.ts`).
// Given again on a ticket whose chain was cut, it goes on where it was.

import { spawn, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { awake } from './lib/awake.ts'
import { pullRequestOf } from './lib/github.ts'
import { launchable } from './lib/launch.ts'
import { expertSkills } from './lib/review.ts'
import { allRuns, isBuild, mainRoot, runsDirectory } from './lib/runs.ts'
import { refuse, refuseWithoutRoom, worktreeOf } from './lib/session.ts'
import { branchOf } from './lib/ticket.ts'

const [ticketArgument = '', summary] = process.argv.slice(2)
const number = Number(ticketArgument)
if (!Number.isInteger(number) || number <= 0)
  refuse('Uso: pnpm agents:phases <número del ticket> [resumen-en-ingles]')

const root = mainRoot(process.cwd())
const { ticket } = launchable(number, root)
const base = join(runsDirectory(root), `${number}-phases`)
const pidFile = `${base}.pid`
if (isRunning(pidFile))
  refuse(`La cadena del #${number} ya está en marcha: ${base}.log.`)
refuseWithoutRoom(root, 'lanza')

// A chain that was cut goes on in the branch it had, whatever the summary.
const runs = allRuns(root).filter((run) => run.ticket === number)
const branch = runs.at(-1)?.branch ?? branchOf(number, ticket, summary)
const worktree = worktreeOf(root, number)
if (existsSync(worktree) && !runs.some(isBuild))
  refuse(`Ya hay una copia de trabajo para el #${number} en ${worktree}.`)
const pr = pullRequestOf(root, branch)
if (pr && pr.state !== 'OPEN')
  refuse(`La PR #${pr.number} del #${number} ya no está abierta: no se lanza.`)

// Said now, when someone is looking. Each phase writes it down in its record.
expertSkills('Cadena')

mkdirSync(runsDirectory(root), { recursive: true })
const log = openSync(`${base}.log`, 'a')
const [command = '', ...args] = awake(process.platform, [
  process.execPath,
  join(import.meta.dirname, 'chain.ts'),
  String(number),
  branch,
])
const chain = spawn(command, args, {
  cwd: root,
  detached: true,
  stdio: ['ignore', log, log],
})
writeFileSync(pidFile, String(chain.pid))
chain.unref()
process.stdout.write(
  `En marcha la cadena del #${number}, en la rama \`${branch}\`. Lo que hace se apunta en ${base}.log, y cada fase en ${runsDirectory(root)}.\n`,
)

// Whether the process of that file is still a chain: after a restart its
// number may be anyone's.
function isRunning(file: string): boolean {
  if (!existsSync(file)) return false
  const pid = readFileSync(file, 'utf8').trim()
  const shown = spawnSync('ps', ['-p', pid, '-ww', '-o', 'command='], {
    encoding: 'utf8',
  })
  return (shown.stdout ?? '').includes('chain.ts')
}
