// Whether a pull request may change the protected paths it changes. What says
// so is the ticket the pull request links, by how its title starts. The name
// of the branch says nothing: the agent chooses it. The workflow runs main's
// copy of this script, so a pull request cannot loosen the rule that judges
// it.
//
// Usage, from the root of a clone that has the commit:
//   PR_BODY=<description> node protected-paths.ts <last commit of the pull request>

import { changedIn } from '../../.claude/hooks/lib/git.ts'
import {
  protectedEntry,
  ticketsOf,
} from '../../.claude/hooks/lib/protected.ts'
import { gh, linkedTicket } from './lib/github.ts'

const root = process.cwd()
const files = changedIn(root, process.argv[2] ?? 'HEAD')
const ticket = linkedTicket(process.env.PR_BODY ?? '')
const title = ticket
  ? gh('issue', 'view', ticket, '--json', 'title', '--jq', '.title')
  : null

function whoseItIs(): string {
  if (!ticket)
    return 'Esta PR no enlaza ningún ticket con `Closes #<número>` o `Part of #<número>`.'
  if (title === null) return `Esta PR enlaza el #${ticket}, que no se deja leer.`
  return `Esta PR es del #${ticket}, «${title}».`
}

// Why this pull request may not change `file`.
function refusal(file: string): string | null {
  const entry = protectedEntry(root, file)
  if (!entry) return null
  const refused = `\`${file}\` está protegido (${entry.what})`
  const tickets = ticketsOf(entry)
  if (tickets.length === 0)
    return files.length === 1
      ? null
      : `${refused}: solo se cambia en una PR que no toca nada más.`
  if (tickets.some((start) => title?.startsWith(start))) return null
  const titles = tickets.map((start) => `«${start}»`).join(' o ')
  return `${refused}: solo lo cambia la PR de un ticket titulado ${titles}. ${whoseItIs()}`
}

for (const file of files) {
  const reason = refusal(file)
  if (!reason) continue
  console.log(`::error file=${file}::${reason}`)
  process.exitCode = 1
}
