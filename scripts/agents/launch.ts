// Launches a background agent on a ticket: `pnpm agents:launch <ticket>
// [summary]`. Checks that the ticket is free and that there is room for one
// more session, creates its worktree and its branch, starts the
// session with the model of the ticket's type, writes the run down and moves
// the ticket to En curso on the board.

import { existsSync } from 'node:fs'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { NOT_THE_TASK, ticketComments } from './lib/comments.ts'
import { guidesToRead } from './lib/guides.ts'
import { mainRoot } from './lib/runs.ts'
import {
  MODELS,
  refuse,
  refuseWithoutRoom,
  run,
  startSession,
  worktreeOf,
} from './lib/session.ts'
import { branchOf, readTicket, type Ticket } from './lib/ticket.ts'

const READY_LABEL = 'ready-for-agent'

function openBlockers(number: number, cwd: string): number {
  const api = run(
    'gh',
    [
      'api',
      `repos/{owner}/{repo}/issues/${number}`,
      '--jq',
      '.issue_dependencies_summary.blocked_by',
    ],
    cwd,
  )
  if (!api.ok)
    refuse(`No se pueden contar los bloqueos del #${number}:\n${api.output}`)
  return Number(api.stdout.trim())
}

function prompt(number: number, ticket: Ticket, branch: string): string {
  return `Eres un agente de fondo. Tu encargo es el ticket #${number}, «${ticket.title}», que va abajo. Lee también sus comentarios, con \`${ticketComments(number)}\`, y cumple sus criterios de aceptación, ni más ni menos. ${NOT_THE_TASK}

Trabajas en esta copia de trabajo, en la rama \`${branch}\`, que sale de \`main\`. Empieza con \`pnpm install\`. Al terminar, con las comprobaciones en verde, empuja la rama y abre la PR contra \`main\` como dice \`docs/agents/git.md\`.

${guidesToRead(ticket.body)}${ticket.body}
`
}

const [ticketArgument = '', summary] = process.argv.slice(2)
const number = Number(ticketArgument)
if (!Number.isInteger(number) || number <= 0)
  refuse('Uso: pnpm agents:launch <número del ticket> [resumen-en-ingles]')

const root = mainRoot(process.cwd())
const ticket = readTicket(number, root)
if (!ticket.labels.some(({ name }) => name === READY_LABEL))
  refuse(`El #${number} no lleva la etiqueta \`${READY_LABEL}\`: no se lanza.`)
const blockers = openBlockers(number, root)
if (blockers > 0)
  refuse(`El #${number} tiene ${blockers} bloqueos abiertos: no se lanza.`)
const kind = ticket.body.match(/\*\*Modelo de partida:\*\*\s*(.+)/)?.[1]?.trim()
const choice = kind ? MODELS[kind] : undefined
if (!kind || !choice)
  refuse(
    `El #${number} no dice un modelo de partida conocido (${Object.keys(MODELS).join(', ')}): no se lanza.`,
  )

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
  },
  prompt(number, ticket, branch),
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
