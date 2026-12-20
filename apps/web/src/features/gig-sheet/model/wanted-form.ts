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

export interface WantedProblems {
  deadline: 'missing' | 'out-of-range' | null
  planB: boolean
  who: boolean
  playedWith: boolean
}

// Today as `2030-01-01`, in the local clock.
export function todayOf(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${String(now.getFullYear())}-${month}-${day}`
}

// What is missing or wrong when the person publishes. The deadline goes from
// today to the day of the gig, both included; ISO days compare as text.
export function wantedProblemsOf(
  form: WantedForm,
  today: string,
  gigDate: string,
): WantedProblems {
  return {
    deadline:
      form.deadline === ''
        ? 'missing'
        : form.deadline < today || form.deadline > gigDate
          ? 'out-of-range'
          : null,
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

// The deadline is the end of the chosen day, so that whoever replies that day
// is still in time. Every gig is in the clock of its venue, and for now that
// is the one of whoever publishes.
export function deadlineOf(day: string): string {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, date ?? 1, 23, 59).toISOString()
}
