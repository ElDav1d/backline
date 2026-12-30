// Launches a background agent on a ticket: `pnpm agents:launch <ticket>
// [summary]`. Checks that the ticket is free and that there is room for one
// more session, creates its worktree and its branch, starts the
// session with the model of the ticket's type, writes the run down and moves
// the ticket to En curso on the board.

import { existsSync } from 'node:fs'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { launchable, launchPrompt } from './lib/launch.ts'
import { mainRoot } from './lib/runs.ts'
import {
  refuse,
  refuseWithoutRoom,
  run,
  startSession,
  worktreeOf,
} from './lib/session.ts'
import { branchOf } from './lib/ticket.ts'

const [ticketArgument = '', summary] = process.argv.slice(2)
const number = Number(ticketArgument)
if (!Number.isInteger(number) || number <= 0)
  refuse('Uso: pnpm agents:launch <número del ticket> [resumen-en-ingles]')

const root = mainRoot(process.cwd())
const { ticket, kind, choice } = launchable(number, root)
refuseWithoutRoom(root, 'lanza')

const branch = branchOf(number, ticket, summary)
const worktree = worktreeOf(root, number)
if (existsSync(worktree))
  refuse(`Ya hay una copia de trabajo para el #${number} en ${worktree}.`)
const fetched = run('git', ['fetch', '--quiet', 'origin'], root)
if (!fetched.ok) refuse(`No se puede traer \`origin\`:\n${fetched.output}`)
const added = run(
  'git',
  ['worktree', 'add', '--quiet', '-b', branch, worktree, 'origin/main'],
  root,
)
if (!added.ok) refuse(`No se puede crear la copia de trabajo:\n${added.output}`)

const file = startSession(
  root,
  {
    ticket: number,
    title: ticket.title,
    kind,
    model: choice.model,
    effort: choice.effort,
    branch,
    worktree,
    startedAt: new Date().toISOString(),
    phase: 'build',
  },
  launchPrompt(number, ticket, branch),
)

moveCard(root, String(number), BOARD.inProgress)

// The plan holds the reasons; what an agent needs to build is in the guides.
const reading = ticket.body.split(/^## Qué leer antes$/m)[1]?.split(/^## /m)[0]
if (reading?.includes('05-plan.md'))
  process.stderr.write(
    `Aviso: «Qué leer antes» del #${number} cita \`docs/discovery/05-plan.md\`. Lo que un agente necesita para construir va en las guías de \`docs/agents/\`.\n`,
  )
process.stdout.write(
  `Lanzado el #${number} con ${choice.model}, en ${worktree}, rama \`${branch}\`. La ejecución se apunta en ${file}.\n`,
)
