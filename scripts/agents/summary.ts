// The three numbers of the record, week by week (plan, «El registro de
// ejecuciones»): how many PRs pass the CI at the first attempt, how many
// tickets go back to David, and what a ticket of each type costs, with what
// the external review found in each ticket. A round counts in the week its
// ticket was first launched, so the cost of a ticket stays in one piece.
// `pnpm agents:summary`.

import type { Findings } from './lib/review.ts'
import { allRuns, mainRoot, type Run } from './lib/runs.ts'

// The Monday that starts the week of a moment, as a date.
function weekOf(moment: string): string {
  const day = new Date(moment)
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7))
  return day.toISOString().slice(0, 10)
}

function dollars(amount: number): string {
  return `${amount.toFixed(2)} $`
}

function costByKind(runs: Run[]): string {
  const kinds = [...new Set(runs.map(({ kind }) => kind))].sort()
  return kinds
    .map((kind) => {
      const ofKind = runs.filter((run) => run.kind === kind)
      const tickets = new Set(ofKind.map(({ ticket }) => ticket)).size
      const cost = ofKind.reduce((sum, run) => sum + (run.costUsd ?? 0), 0)
      return `${kind}, ${dollars(cost / tickets)} (${tickets} tickets)`
    })
    .join('; ')
}

// What the external review found in each ticket: blocking, must fix and
// details.
function findingsByTicket(runs: Run[]): string {
  const tickets = [...new Set(runs.map(({ ticket }) => ticket))].sort(
    (a, b) => a - b,
  )
  return tickets
    .map((ticket) => {
      const reviews = runs
        .filter((run) => run.ticket === ticket)
        .flatMap(({ review }) =>
          typeof review === 'object' ? [review] : [],
        )
      if (reviews.length === 0) return `#${ticket}, sin revisión`
      const sum = (pick: (review: Findings) => number) =>
        reviews.reduce((total, review) => total + pick(review), 0)
      return `#${ticket}, ${sum((r) => r.blocking)}/${sum((r) => r.mustFix)}/${sum((r) => r.details)}`
    })
    .join('; ')
}

// The times a hook stopped a session, by hook and by reason, with how many of
// each. A record written before `blocks` only knows how many there were, and
// says so.
function blocksByHookAndReason(runs: Run[]): string {
  const counts = new Map<string, number>()
  for (const { hook, reason } of runs.flatMap(({ blocks }) => blocks ?? [])) {
    const key = `${hook}, «${reason ?? 'sin motivo'}»`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const grouped = [...counts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => `${key}, ${count}`)
  const undetailed = runs
    .filter((run) => !run.blocks)
    .reduce((sum, run) => sum + (run.hookBlocks ?? 0), 0)
  if (undetailed > 0) grouped.push(`${undetailed} sin motivo conocido (registros anteriores)`)
  return grouped.length > 0 ? grouped.join('; ') : 'ninguno'
}

function summary(runs: Run[]): string {
  const finished = runs.filter((run) => run.endedAt)
  if (finished.length === 0)
    return 'El registro no tiene ninguna ejecución terminada.\n'
  const weekOfRun = (run: Run): string => {
    const launches = run.round
      ? runs.filter((other) => other.ticket === run.ticket && !other.round)
      : [run]
    const [first = run.startedAt] = launches
      .map(({ startedAt }) => startedAt)
      .sort()
    return weekOf(first)
  }
  const weeks = [...new Set(finished.map(weekOfRun))].sort()
  return weeks
    .map((week) => {
      const ofWeek = finished.filter((run) => weekOfRun(run) === week)
      const withPr = ofWeek.filter(
        (run) =>
          !run.round &&
          run.ciGreenFirstTime !== null &&
          run.ciGreenFirstTime !== undefined,
      )
      const green = withPr.filter((run) => run.ciGreenFirstTime).length
      const tickets = new Set(ofWeek.map(({ ticket }) => ticket)).size
      const returned = new Set(
        ofWeek.filter((run) => run.returned).map(({ ticket }) => ticket),
      ).size
      return [
        `Semana del ${week}`,
        `- PR verdes a la primera: ${green} de ${withPr.length}`,
        `- Tickets que vuelven a David: ${returned} de ${tickets}`,
        `- Coste por ticket de cada tipo: ${costByKind(ofWeek)}`,
        `- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: ${findingsByTicket(ofWeek)}`,
        `- Frenos de los hooks, por hook y motivo: ${blocksByHookAndReason(ofWeek)}`,
      ].join('\n')
    })
    .join('\n\n')
    .concat('\n')
}

process.stdout.write(summary(allRuns(mainRoot(process.cwd()))))
