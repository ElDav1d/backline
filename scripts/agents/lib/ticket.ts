// A ticket as the launcher and the task of a cloud session read it.

import { refuse, run } from './session.ts'

export interface Ticket {
  title: string
  body: string
  labels: { name: string }[]
}

export function readTicket(number: number, cwd: string): Ticket {
  const view = run(
    'gh',
    ['issue', 'view', String(number), '--json', 'title,body,labels'],
    cwd,
  )
  if (!view.ok) refuse(`No se puede leer el ticket #${number}:\n${view.output}`)
  return JSON.parse(view.stdout) as Ticket
}

function slug(text: string): string {
  return text
    .replace(/^[^:]*:/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .split('-')
    .slice(0, 5)
    .join('-')
}

// The branch of a ticket. Without a summary, it comes from the title.
export function branchOf(
  number: number,
  ticket: Ticket,
  summary?: string,
): string {
  return `ticket/${number}-${summary ?? slug(ticket.title)}`
}
