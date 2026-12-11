// Whether a specification pull request carries David's change by hand: a
// commit made outside an agent session that changes the specifications. It may
// add a row, change one, or write down in the log which rule he changed and
// which test went red. The commit-msg hook refuses a commit from an agent
// session without its co-author line, so a commit without it came from a
// terminal where no agent was running. The workflow runs main's copy of this
// script, so a pull request cannot loosen the rule that judges it.
//
// Usage, from the root of a clone that has the commit:
//   PR_BODY=<description> node specification-commit.ts <last commit of the pull request>

import { commitsIn } from '../../.claude/hooks/lib/git.ts'
import {
  SPECIFICATIONS,
  SPECIFICATION_TICKET,
} from '../../.claude/hooks/lib/protected.ts'
import { gh, linkedTicket } from './lib/github.ts'

// The line the commit-msg hook demands of a commit from an agent session.
const CO_AUTHOR = /^Co-Authored-By: .+ <noreply@anthropic\.com>$/im

const root = process.cwd()
const ticket = linkedTicket(process.env.PR_BODY ?? '')
const title = ticket
  ? gh('issue', 'view', ticket, '--json', 'title', '--jq', '.title')
  : null

const byHand = commitsIn(root, process.argv[2] ?? 'HEAD').some(
  ({ message, files }) =>
    !CO_AUTHOR.test(message) &&
    files.some((file) => file.startsWith(SPECIFICATIONS)),
)

if (title?.startsWith(SPECIFICATION_TICKET) && !byHand) {
  console.log(
    `::error::Esta PR es del #${ticket}, «${title}», y ninguno de sus commits que cambian \`${SPECIFICATIONS}\` se hizo fuera de una sesión de agente. Antes de aprobarla, David añade un caso o cambia una regla a mano, o apunta en \`${SPECIFICATIONS}log.md\` qué regla cambió y qué prueba se puso en rojo, y hace el commit desde su terminal.`,
  )
  process.exitCode = 1
}
