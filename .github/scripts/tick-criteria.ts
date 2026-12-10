// When a pull request is merged: ticks in its ticket each criterion that the
// description brings ticked and that matches, letter by letter, one the ticket
// has unticked. Those that match no criterion of the ticket it lists in a
// comment on the pull request. It never ticks blind: a ticket that closes with
// an empty box is the warning.
//
// Usage, from the root of a clone:
//   PR_BODY=<description> node tick-criteria.ts <number of the pull request>

import { gh, linkedTicket } from './lib/github.ts'

const TICKED = /^- \[x\] (.+?)\s*$/i
const UNTICKED = /^- \[ \] (.+?)\s*$/

const pullRequest = process.argv[2]
const description = process.env.PR_BODY ?? ''
const ticket = linkedTicket(description)
if (!pullRequest || !ticket) process.exit(0)

const body = gh('issue', 'view', ticket, '--json', 'body', '--jq', '.body')
if (body === null) process.exit(1)

const brought = description
  .split('\n')
  .flatMap((line) => line.match(TICKED)?.[1] ?? [])
const lines = body.split('\n')
const criteria = lines.flatMap(
  (line) => (line.match(TICKED) ?? line.match(UNTICKED))?.[1] ?? [],
)

const ticked = lines
  .map((line) => {
    const criterion = line.match(UNTICKED)?.[1]
    return criterion && brought.includes(criterion)
      ? line.replace('- [ ]', '- [x]')
      : line
  })
  .join('\n')
if (ticked !== body && gh('issue', 'edit', ticket, '--body', ticked) === null)
  process.exitCode = 1

const unmatched = brought.filter((criterion) => !criteria.includes(criterion))
if (unmatched.length > 0) {
  const list = unmatched.map((criterion) => `- ${criterion}`).join('\n')
  const comment = `Estos criterios vienen marcados en la descripción y no coinciden letra por letra con ninguno del #${ticket}, así que no se han marcado en el ticket:\n\n${list}`
  if (gh('pr', 'comment', pullRequest, '--body', comment) === null)
    process.exitCode = 1
}
