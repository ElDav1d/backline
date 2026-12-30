// The three numbers of the record, week by week (plan, «El registro de
// ejecuciones»): how many PRs pass the CI at the first attempt, how many
// tickets go back to David, and what a ticket of each type costs, with what
// the external review found in each ticket. A round counts in the week its
// ticket was first launched, and so do the phases around the construction, so
// the cost of a ticket stays in one piece.
// `pnpm agents:summary`.

import { spawnSync } from 'node:child_process'
import { BOARD } from '../../.claude/hooks/lib/board.ts'
import {
  marked,
  numbered,
  precision,
  verdicts,
  type Findings,
  type Judged,
} from './lib/review.ts'
import {
  allRuns,
  isBuild,
  mainRoot,
  PHASES,
  type Phase,
  type Run,
} from './lib/runs.ts'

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
        .flatMap(({ review }) => (typeof review === 'object' ? [review] : []))
      if (reviews.length === 0) return `#${ticket}, sin revisión`
      const sum = (pick: (review: Findings) => number) =>
        reviews.reduce((total, review) => total + pick(review), 0)
      return `#${ticket}, ${sum((r) => r.blocking)}/${sum((r) => r.mustFix)}/${sum((r) => r.details)}`
    })
    .join('; ')
}

interface Review {
  body: string
  submitted_at?: string
  user: { login: string } | null
}

function api<T>(path: string): T | null {
  const answer = spawnSync('gh', ['api', path], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  if (answer.status !== 0) return null
  try {
    return JSON.parse(answer.stdout) as T
  } catch {
    return null
  }
}

// What David has marked in the external review of the PR of a branch: the
// severity of each numbered finding and his verdicts. Only his account counts,
// and only what he wrote after the review. Nothing when GitHub does not answer
// or the PR has no external review: its findings stay not judged.
function marksOf(branch: string) {
  const repository = `${BOARD.owner}/${BOARD.repository}`
  const head = encodeURIComponent(`${BOARD.owner}:${branch}`)
  const pr = api<{ number: number }[]>(
    `repos/${repository}/pulls?head=${head}&state=all`,
  )?.[0]
  if (!pr) return null
  const review = (
    api<Review[]>(
      `repos/${repository}/pulls/${pr.number}/reviews?per_page=100`,
    ) ?? []
  )
    .filter((it) => it.user?.login === BOARD.owner && marked(it.body))
    .at(-1)
  if (!review) return null
  const comments =
    api<{ body: string; created_at: string; user: { login: string } | null }[]>(
      `repos/${repository}/issues/${pr.number}/comments?per_page=100`,
    ) ?? []
  return {
    order: numbered(review.body),
    verdicts: verdicts(
      comments
        .filter(
          (it) =>
            it.user?.login === BOARD.owner &&
            it.created_at > (review.submitted_at ?? ''),
        )
        .map((it) => it.body),
    ),
  }
}

// How many findings of each severity were real, false or not judged, and the
// share of the real ones among those judged.
function precisionOf(runs: Run[]): string {
  const keys = ['blocking', 'mustFix', 'details'] as const
  const sums = keys.map((): Judged => ({ real: 0, false: 0, unjudged: 0 }))
  for (const ticket of new Set(runs.map((run) => run.ticket))) {
    const found = runs
      .filter((run) => run.ticket === ticket)
      .find((run) => typeof run.review === 'object')
    if (!found || typeof found.review !== 'object') continue
    const marks = marksOf(found.branch)
    const judged = precision(
      found.review,
      marks?.order ?? '',
      marks?.verdicts ?? new Map(),
    )
    keys.forEach((key, index) => {
      const sum = sums[index]
      if (!sum) return
      sum.real += judged[key].real
      sum.false += judged[key].false
      sum.unjudged += judged[key].unjudged
    })
  }
  const [blocking, mustFix, details] = sums.map((sum) => {
    const done = sum.real + sum.false
    const share = done === 0 ? '—' : `${Math.round((sum.real / done) * 100)} %`
    return `${sum.real}/${sum.false}/${sum.unjudged}, ${share}`
  })
  return `bloqueantes ${blocking}; hay que arreglar ${mustFix}; detalles ${details}`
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

// The most context a session of each phase reached, and in which ticket.
// Nothing when no record says it, like those written before it was kept.
function contextByPhase(runs: Run[]): string {
  return (Object.keys(PHASES) as Phase[])
    .flatMap((phase) => {
      const [most] = runs
        .filter((run) => (run.phase ?? 'build') === phase && run.maxContext)
        .sort((a, b) => (b.maxContext ?? 0) - (a.maxContext ?? 0))
      return most
        ? [`${PHASES[phase]}, ${most.maxContext} tokens (#${most.ticket})`]
        : []
    })
    .join('; ')
}

// A session that launched the agent of a ticket: not a round, nor one of the
// phases around the construction.
function isLaunch(run: Run): boolean {
  return isBuild(run) && !run.round
}

// The type of a ticket is the prefix of its title, as the launcher and the CI
// read it.
function typeOf(title: string): string {
  const colon = title.indexOf(':')
  return colon > 0 ? title.slice(0, colon).trim() : '(sin tipo)'
}

const FEW_RUNS = 3

// Each pair of ticket type and model with its effort: how many runs, what a
// run costs and lasts, how many PRs pass the CI at the first attempt, how many
// tickets go back to David and how often a hook stops a run. Neither a round nor
// a phase around the construction is a run of its own: its cost, time and stops
// add to the first launch of its ticket.
function byTypeAndModel(runs: Run[]): string {
  const launches = runs.filter(isLaunch)
  const groups = new Map<string, Run[]>()
  for (const launch of launches) {
    const key = `${typeOf(launch.title)}, ${launch.model} (${launch.effort})`
    groups.set(key, [...(groups.get(key) ?? []), launch])
  }
  const firstLaunch = (ticket: number): Run | undefined =>
    launches
      .filter((launch) => launch.ticket === ticket)
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0]
  const sessionsOf = (launch: Run): Run[] =>
    runs.filter(
      (run) =>
        run === launch || (!isLaunch(run) && firstLaunch(run.ticket) === launch),
    )
  const rows = [...groups.keys()].sort().map((key) => {
    const group = groups.get(key) ?? []
    // The mean of what a run adds up to with its rounds. With `known`, a run
    // whose sessions report no value leaves the mean, instead of counting as
    // zero: a session without a result has no cost or duration to average.
    const mean = (
      pick: (run: Run) => number | null | undefined,
      known = false,
    ): number | null => {
      const totals = group
        .filter((run) => !known || sessionsOf(run).some((s) => pick(s) != null))
        .map((run) =>
          sessionsOf(run).reduce((total, s) => total + (pick(s) ?? 0), 0),
        )
      return totals.length === 0
        ? null
        : totals.reduce((total, value) => total + value, 0) / totals.length
    }
    const cost = mean((run) => run.costUsd, true)
    const duration = mean((run) => run.durationMs, true)
    const blocks = mean((run) => run.hookBlocks)
    const withPr = group.filter(
      (run) =>
        run.ciGreenFirstTime !== null && run.ciGreenFirstTime !== undefined,
    )
    const green = withPr.filter((run) => run.ciGreenFirstTime).length
    const stuck = new Set(
      group
        .filter((run) =>
          runs.some((other) => other.ticket === run.ticket && other.returned),
        )
        .map(({ ticket }) => ticket),
    ).size
    const few =
      group.length < FEW_RUNS
        ? ` (menos de ${FEW_RUNS} ejecuciones: no te fíes de la media)`
        : ''
    return `- ${key}: ${group.length} ${group.length === 1 ? 'ejecución' : 'ejecuciones'}${few}, coste medio ${cost === null ? 'sin dato' : dollars(cost)}, duración media ${duration === null ? 'sin dato' : `${(duration / 60000).toFixed(1)} min`}, PR verdes a la primera ${green} de ${withPr.length}, tickets con agent-stuck ${stuck}, frenos de los hooks por ejecución ${(blocks ?? 0).toFixed(1)}`
  })
  return ['Por tipo de ticket y modelo', ...rows].join('\n')
}

function summary(runs: Run[]): string {
  const finished = runs.filter((run) => run.endedAt)
  if (finished.length === 0)
    return 'El registro no tiene ninguna ejecución terminada.\n'
  const weekOfRun = (run: Run): string => {
    const launches = isLaunch(run)
      ? [run]
      : runs.filter((other) => other.ticket === run.ticket && isLaunch(other))
    const [first = run.startedAt] = launches
      .map(({ startedAt }) => startedAt)
      .sort()
    return weekOf(first)
  }
  const weeks = [...new Set(finished.map(weekOfRun))].sort()
  const sections = weeks.map((week) => {
    const ofWeek = finished.filter((run) => weekOfRun(run) === week)
    const withPr = ofWeek.filter(
      (run) =>
        isLaunch(run) &&
        run.ciGreenFirstTime !== null &&
        run.ciGreenFirstTime !== undefined,
    )
    const green = withPr.filter((run) => run.ciGreenFirstTime).length
    const tickets = new Set(ofWeek.map(({ ticket }) => ticket)).size
    const returned = new Set(
      ofWeek.filter((run) => run.returned).map(({ ticket }) => ticket),
    ).size
    const context = contextByPhase(ofWeek)
    const atCeiling = ofWeek.filter((run) => run.budgetReached).length
    return [
      `Semana del ${week}`,
      `- PR verdes a la primera: ${green} de ${withPr.length}`,
      `- Tickets que vuelven a David: ${returned} de ${tickets}`,
      `- Coste por ticket de cada tipo: ${costByKind(ofWeek)}`,
      `- Hallazgos de la revisión externa por ticket, bloqueantes/hay que arreglar/detalles: ${findingsByTicket(ofWeek)}`,
      `- Precisión de la revisión externa, reales/falsos/sin juzgar y % de reales sobre los juzgados: ${precisionOf(ofWeek)}`,
      ...(context ? [`- Máximo de contexto por fase: ${context}`] : []),
      ...(atCeiling > 0
        ? [
            `- Ejecuciones que llegaron al techo de gasto, aparte de los atascos: ${atCeiling} de ${ofWeek.length}`,
          ]
        : []),
      `- Frenos de los hooks, por hook y motivo: ${blocksByHookAndReason(ofWeek)}`,
    ].join('\n')
  })
  return [...sections, byTypeAndModel(finished)].join('\n\n').concat('\n')
}

process.stdout.write(summary(allRuns(mainRoot(process.cwd()))))
