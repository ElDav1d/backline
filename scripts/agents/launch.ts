// Launches a background agent on a ticket: `pnpm agents:launch <ticket>
// [summary]`. Checks that the ticket is free and that there is room for one
// more session, creates its worktree and its branch, starts the
// session with the model of the ticket's type, writes the run down and moves
// the ticket to En curso on the board.

import { existsSync } from 'node:fs'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { guidesFor } from './lib/guides.ts'
import { mainRoot } from './lib/runs.ts'
import {
  MODELS,
  refuse,
  refuseWithoutRoom,
  run,
  startSession,
  worktreeOf,
} from './lib/session.ts'

interface Ticket {
  title: string
  body: string
  labels: { name: string }[]
}

const READY_LABEL = 'ready-for-agent'

function readTicket(number: number, cwd: string): Ticket {
  const view = run(
    'gh',
    ['issue', 'view', String(number), '--json', 'title,body,labels'],
    cwd,
  )
  if (!view.ok) refuse(`No se puede leer el ticket #${number}:\n${view.output}`)
  return JSON.parse(view.stdout) as Ticket
}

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

function slug(text: string): string {
  return text
    .replace(/^[^:]*:/, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .split('-')
    .slice(0, 5)
    .join('-')
}

function prompt(number: number, ticket: Ticket, branch: string): string {
  return `Eres un agente de fondo. Tu encargo es el ticket #${number}, «${ticket.title}», que va abajo. Lee también sus comentarios, con \`gh issue view ${number} --comments\`, y cumple sus criterios de aceptación, ni más ni menos.

Trabajas en esta copia de trabajo, en la rama \`${branch}\`, que sale de \`main\`. Empieza con \`pnpm install\`. Al terminar, con las comprobaciones en verde, empuja la rama y abre la PR contra \`main\` como dice \`docs/agents/git.md\`.

${guidesToRead(ticket.body)}${ticket.body}
`
}

// A guide that sits next to the code guides little; one the task names, a
// session opens (ticket 231 measured it).
function guidesToRead(body: string): string {
  const guides = guidesFor(body)
  if (guides.length === 0) return ''
  return `Antes de tocar nada, abre con Read ${guides.map((guide) => `\`${guide}\``).join(', ')}: son las guías de las partes que toca el ticket.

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

const branch = `ticket/${number}-${summary ?? slug(ticket.title)}`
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
