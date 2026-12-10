// Launches a background agent on a ticket: `pnpm agents:launch <ticket>
// [summary]`. Checks that the ticket is free and that there is room for one
// more session, creates its worktree, its branch and its database, starts the
// session with the model of the ticket's type, writes the run down and moves
// the ticket to En curso on the board. The session itself runs in `run.ts`,
// detached, so this command returns at once.

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, openSync, readFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { BOARD, moveCard } from '../../.claude/hooks/lib/board.ts'
import { databaseName, ensureDatabase } from './lib/database.ts'
import {
  mainRoot,
  runningRuns,
  runsDirectory,
  writeRun,
  type Run,
} from './lib/runs.ts'

interface Ticket {
  title: string
  body: string
  labels: { name: string }[]
}

interface Config {
  maxSessions: number
}

// The model and effort for each starting model a ticket's notes can name
// (plan, «Cómo trabajan los agentes de fondo»).
const MODELS: Record<string, { model: string; effort: string }> = {
  'El más capaz': { model: 'opus', effort: 'high' },
  'El intermedio': { model: 'sonnet', effort: 'medium' },
}
const READY_LABEL = 'ready-for-agent'
// Only these tickets may write the guard configuration (docs/agents/guards.md).
const GRANTED = /^(Entorno|Esqueleto):/

function refuse(reason: string): never {
  process.stderr.write(`${reason}\n`)
  process.exit(1)
}

function run(
  command: string,
  args: string[],
  cwd: string,
): { ok: boolean; stdout: string; output: string } {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  return {
    ok: result.status === 0,
    stdout: result.stdout ?? '',
    output: `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`,
  }
}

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

Trabajas en esta copia de trabajo, en la rama \`${branch}\`, que sale de \`main\`. Empieza con \`pnpm install\`. Tu base de datos es la de \`DATABASE_URL\`. Al terminar, con las comprobaciones en verde, empuja la rama y abre la PR contra \`main\` como dice \`docs/agents/git.md\`.

${ticket.body}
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

const config = JSON.parse(
  readFileSync(join(import.meta.dirname, 'config.json'), 'utf8'),
) as Config
const running = runningRuns(root).length
if (running >= config.maxSessions)
  refuse(
    `Ya hay ${running} sesiones de fondo en marcha, y el tope es ${config.maxSessions}: no se lanza.`,
  )

const branch = `ticket/${number}-${summary ?? slug(ticket.title)}`
const worktree = join(root, '.claude/worktrees', `ticket-${number}`)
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

const database = databaseName(number)
let databaseUrl: string
try {
  databaseUrl = ensureDatabase(database)
} catch (error) {
  refuse((error as Error).message)
}

const startedAt = new Date().toISOString()
const file = join(
  runsDirectory(root),
  `${number}-${startedAt.replace(/[:.]/g, '-')}.json`,
)
const record: Run = {
  ticket: number,
  title: ticket.title,
  kind,
  model: choice.model,
  effort: choice.effort,
  branch,
  worktree,
  database,
  startedAt,
}
writeRun(file, record)

// The session runs with Node 24 first in the PATH, marked as background, with
// its own database and, only for an environment or skeleton ticket, the grant.
const env: NodeJS.ProcessEnv = {
  ...process.env,
  PATH: `${dirname(process.execPath)}${delimiter}${process.env.PATH ?? ''}`,
  BACKLINE_BACKGROUND: '1',
  DATABASE_URL: databaseUrl,
}
delete env.BACKLINE_GUARDS
if (GRANTED.test(ticket.title)) env.BACKLINE_GUARDS = '1'
const log = openSync(file.replace(/\.json$/, '.log'), 'a')
spawn(
  process.execPath,
  [join(import.meta.dirname, 'run.ts'), file, prompt(number, ticket, branch)],
  { cwd: worktree, detached: true, stdio: ['ignore', log, log], env },
).unref()

moveCard(root, String(number), BOARD.inProgress)
process.stdout.write(
  `Lanzado el #${number} con ${choice.model}, en ${worktree}, rama \`${branch}\`. La ejecución se apunta en ${file}.\n`,
)
