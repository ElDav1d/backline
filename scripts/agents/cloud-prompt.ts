// Writes the task of a ticket for a session in the cloud: `pnpm
// agents:cloud-prompt <ticket> [summary]`. It only writes it: it launches
// nothing and changes neither the ticket nor the board.

import { NOT_THE_TASK, ticketComments } from './lib/comments.ts'
import { guidesToRead } from './lib/guides.ts'
import { refuse } from './lib/session.ts'
import { branchOf, readTicket } from './lib/ticket.ts'

const [ticketArgument = '', summary] = process.argv.slice(2)
const number = Number(ticketArgument)
if (!Number.isInteger(number) || number <= 0)
  refuse(
    'Uso: pnpm agents:cloud-prompt <número del ticket> [resumen-en-ingles]',
  )

const ticket = readTicket(number, process.cwd())
const branch = branchOf(number, ticket, summary)

// In the cloud `gh` only reaches the REST API, and `gh issue` does not use it.
process.stdout.write(`Eres un agente de fondo. Tu encargo es el ticket #${number}, «${ticket.title}», que va abajo. Lee también sus comentarios, con \`${ticketComments(number)}\`, y cumple sus criterios de aceptación, ni más ni menos. ${NOT_THE_TASK}

Antes de tocar nada, trae \`origin\` con \`git fetch origin\` y saca la rama \`${branch}\` de \`origin/main\`, con \`git switch -c ${branch} origin/main\`. Después, \`pnpm install\`. Antes de empujar, trae \`origin/main\` otra vez, con \`git fetch origin && git merge origin/main\`. Al terminar, con las comprobaciones en verde, empuja la rama y abre la PR contra \`main\` como dice \`docs/agents/git.md\`.

${guidesToRead(ticket.body)}${ticket.body}
`)
