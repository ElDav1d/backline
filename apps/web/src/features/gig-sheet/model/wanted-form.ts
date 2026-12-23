import { selectedWho } from './piece-form'
import type { PlanBFacts } from './plan-b'

// What is written in the form that publishes a wanted. The day is `2030-02-01`,
// as the field of the system gives it.

// The plan B is one of two things: somebody of the lineup or the venue provides
// the piece, or it is played with something else.
export type PlanBKind = 'provides' | 'other'

export interface WantedForm {
  deadline: string
  // Nothing is marked until the person chooses.
  planB: PlanBKind | null
  // What the selector holds, as in `piece-form.ts`.
  who: string
  playedWith: string
}

export function emptyWantedForm(): WantedForm {
  return { deadline: '', planB: null, who: '', playedWith: '' }
}

// What the form holds for a wanted that is already published, to change it.
export function wantedFormOf(published: {
  deadline: string
  plan_b: PlanBFacts | null
}): WantedForm {
  const planB = published.plan_b
  if (planB === null)
    return { ...emptyWantedForm(), deadline: dayOfDeadline(published.deadline) }
  return {
    deadline: dayOfDeadline(published.deadline),
    planB: planB.provided_by === null ? 'other' : 'provides',
    who: selectedWho(planB.provided_by, planB.band),
    playedWith: planB.played_with ?? '',
  }
}

// What the person changed of a published wanted. What stays as it was is not
// sent again: sending the deadline again would move it to the end of its day.
export function wantedChangesOf(
  form: WantedForm,
  published: { deadline: string; plan_b: PlanBFacts | null },
): { deadline: boolean; planB: boolean } {
  const before = wantedFormOf(published)
  const sameWho = form.planB === 'provides' && form.who === before.who
  const samePlayedWith =
    form.planB === 'other' && form.playedWith.trim() === before.playedWith
  return {
    deadline: form.deadline !== before.deadline,
    planB: form.planB !== before.planB || !(sameWho || samePlayedWith),
  }
}

export interface WantedProblems {
  deadline: 'missing' | 'out-of-range' | null
  planB: boolean
  who: boolean
  playedWith: boolean
}

// Every gig is in the clock of its venue, and for now that is Madrid's, as in
// the API: what the device's clock says never decides a day.
const VENUE_TIME_ZONE = 'Europe/Madrid'

// The parts of an instant on the venue's clock.
function partsInVenue(instant: Date): Record<string, number> {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: VENUE_TIME_ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(instant)
  return Object.fromEntries(
    parts.map((part) => [part.type, Number(part.value)]),
  )
}

// The day of an instant at the venue, as `2030-01-01`.
export function dayInVenue(instant: Date): string {
  const parts = partsInVenue(instant)
  const month = String(parts.month).padStart(2, '0')
  const day = String(parts.day).padStart(2, '0')
  return `${String(parts.year)}-${month}-${day}`
}

// Today as `2030-01-01`, at the venue.
export function todayOf(now: Date): string {
  return dayInVenue(now)
}

function deadlineProblem(
  form: WantedForm,
  today: string,
  gigDate: string,
): WantedProblems['deadline'] {
  if (form.deadline === '') return 'missing'
  if (form.deadline < today || form.deadline > gigDate) return 'out-of-range'
  return null
}

// What is missing or wrong when the person publishes. The deadline goes from
// today to the day of the gig, both included; ISO days compare as text.
export function wantedProblemsOf(
  form: WantedForm,
  today: string,
  gigDate: string,
): WantedProblems {
  return {
    deadline: deadlineProblem(form, today, gigDate),
    planB: form.planB === null,
    who: form.planB === 'provides' && form.who === '',
    playedWith: form.planB === 'other' && form.playedWith.trim() === '',
  }
}

export function hasWantedProblems(problems: WantedProblems): boolean {
  return (
    problems.deadline !== null ||
    problems.planB ||
    problems.who ||
    problems.playedWith
  )
}

function dayOfDeadline(deadline: string): string {
  return dayInVenue(new Date(deadline))
}

// The deadline is the end of the chosen day at the venue, so that whoever
// replies that day is still in time.
export function deadlineOf(day: string): string {
  const [year, month, date] = day.split('-').map(Number)
  const wanted = Date.UTC(year ?? 0, (month ?? 1) - 1, date ?? 1, 23, 59)
  // The venue's offset at that moment. One pass is enough at 23:59: the clocks
  // change around three in the morning, never on the way to that time.
  const parts = partsInVenue(new Date(wanted))
  const shown = Date.UTC(
    parts.year ?? 0,
    (parts.month ?? 1) - 1,
    parts.day ?? 1,
    parts.hour ?? 0,
    parts.minute ?? 0,
  )
  const instant = wanted - (shown - wanted)
  return new Date(instant).toISOString()
}

// What the form of a wanted holds while the wanted is not read yet.
export function editedDeadline(form: WantedForm | null): string {
  if (form === null) return ''
  return form.deadline
}

export function editedPlanB(form: WantedForm | null): PlanBKind | null {
  if (form === null) return null
  return form.planB
}

export function editedWho(form: WantedForm | null): string {
  if (form === null) return ''
  return form.who
}

export function editedPlayedWith(form: WantedForm | null): string {
  if (form === null) return ''
  return form.playedWith
}
