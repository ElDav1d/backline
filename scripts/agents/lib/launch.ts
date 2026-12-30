// What `pnpm agents:launch` and `pnpm agents:phases` share: when a ticket is
// free to start, and the task of the agent that builds it.

import { NOT_THE_TASK, ticketComments } from './comments.ts'
import { guidesToRead } from './guides.ts'
import { MODELS, refuse, run } from './session.ts'
import { readTicket, type Ticket } from './ticket.ts'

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

// The task of the agent that builds the ticket.
export function launchPrompt(
  number: number,
  ticket: Ticket,
  branch: string,
): string {
  return `Eres un agente de fondo. Tu encargo es el ticket #${number}, «${ticket.title}», que va abajo. Lee también sus comentarios, con \`${ticketComments(number)}\`, y cumple sus criterios de aceptación, ni más ni menos. ${NOT_THE_TASK}

Trabajas en esta copia de trabajo, en la rama \`${branch}\`, que sale de \`main\`. Empieza con \`pnpm install\`. Al terminar, con las comprobaciones en verde, empuja la rama y abre la PR contra \`main\` como dice \`docs/agents/git.md\`.

${guidesToRead(ticket.body)}${ticket.body}
`
}

// A ticket that is ready, has no open blockers and names a known starting
// model. Any other is refused.
export function launchable(
  number: number,
  root: string,
): {
  ticket: Ticket
  kind: string
  choice: { model: string; effort: string }
} {
  const ticket = readTicket(number, root)
  if (!ticket.labels.some(({ name }) => name === READY_LABEL))
    refuse(
      `El #${number} no lleva la etiqueta \`${READY_LABEL}\`: no se lanza.`,
    )
  const blockers = openBlockers(number, root)
  if (blockers > 0)
    refuse(`El #${number} tiene ${blockers} bloqueos abiertos: no se lanza.`)
  const kind = ticket.body
    .match(/\*\*Modelo de partida:\*\*\s*(.+)/)?.[1]
    ?.trim()
  const choice = kind ? MODELS[kind] : undefined
  if (!kind || !choice)
    refuse(
      `El #${number} no dice un modelo de partida conocido (${Object.keys(MODELS).join(', ')}): no se lanza.`,
    )
  return { ticket, kind, choice }
}
