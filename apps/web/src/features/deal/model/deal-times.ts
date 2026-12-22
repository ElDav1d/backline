import { texts } from '@/shared/texts/es'
import { formatDayOfWeek, formatWeekdayAndDay } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import type { DealFacts } from './deal-page'

// The form of the final times, as the fields of the system give them: `17:00`
// and `2026-12-17`.
export interface DealTimesForm {
  delivery: string
  pickup: string
  reconfirmUntil: string
}

// Setting them; changing them before they were reconfirmed, with the last day
// (question 204 of the plan); or changing them once reconfirmed, without it
// (question 186).
export type DealTimesMode = 'set' | 'change-to-reconfirm' | 'change-reconfirmed'

export interface DealTimesShown {
  mode: DealTimesMode
  title: string
  // The deal in its terms.
  sentence: string
  // What the last day is for, when it is asked.
  reconfirmUntilHelp: string | null
  // What happens on sending.
  consequences: string[]
  // Where going back and sending lead: the deal.
  dealHref: string
  // The name of the deal, which the way back says.
  dealName: string
}

// What is wrong with the form: a time that is missing, or a last day that is
// missing or does not fall between today and the day of the gig.
export interface DealTimesProblems {
  delivery: boolean
  pickup: boolean
  reconfirmUntil: boolean
}

// What is sent: the two times and, when it is asked, the last day.
export interface DealTimesToSend {
  delivery_time: string
  pickup_time: string
  reconfirm_until?: string
}

export function dealTimesModeOf(deal: DealFacts): DealTimesMode {
  if (deal.reconfirmed_at !== null) return 'change-reconfirmed'
  if (deal.reconfirm_by !== null) return 'change-to-reconfirm'
  return 'set'
}

function dateOf(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

function sentenceOf(deal: DealFacts): string {
  const terms = deal.terms
  const day = formatDayOfWeek(dateOf(terms.gig_date), defaultLocale)
  return texts.deal.times.sentence(
    deal.supplier_name ?? '',
    terms.piece.toLocaleLowerCase(defaultLocale),
    terms.venue,
    day.charAt(0).toLocaleLowerCase(defaultLocale) + day.slice(1),
  )
}

function consequencesOf(mode: DealTimesMode, supplier: string): string[] {
  const t = texts.deal.times
  if (mode === 'set') return [t.setConsequence(supplier)]
  if (mode === 'change-to-reconfirm') return [t.changeConsequence(supplier)]
  return [t.reconfirmedAlready(supplier), t.notCancelled]
}

export function dealTimesShownOf(
  deal: DealFacts | undefined,
): DealTimesShown | null {
  if (deal === undefined) return null
  const t = texts.deal.times
  const mode = dealTimesModeOf(deal)
  const supplier = deal.supplier_name ?? ''
  const help = () => {
    if (mode === 'change-reconfirmed') return null
    return t.reconfirmUntilHelp(supplier)
  }
  return {
    mode,
    title: mode === 'set' ? t.set : t.change,
    sentence: sentenceOf(deal),
    reconfirmUntilHelp: help(),
    consequences: consequencesOf(mode, supplier),
    dealHref: `/tratos/${String(deal.id)}`,
    dealName: deal.terms.piece,
  }
}

// «17:00:00» as the field of a time takes it, «17:00».
function fieldTime(time: string | null): string {
  if (time === null) return ''
  return time.slice(0, 5)
}

// What the form starts with: empty to set them, and what the deal has to
// change them.
export function dealTimesFormOf(deal: DealFacts | undefined): DealTimesForm {
  if (deal === undefined)
    return { delivery: '', pickup: '', reconfirmUntil: '' }
  return {
    delivery: fieldTime(deal.delivery_time),
    pickup: fieldTime(deal.pickup_time),
    reconfirmUntil: deal.reconfirm_until ?? '',
  }
}

// The last day once the API says it does not fall between today and the day
// of the gig.
export const reconfirmUntilOutOfRange: DealTimesProblems = {
  delivery: false,
  pickup: false,
  reconfirmUntil: true,
}

// What is wrong before sending, or `null` if nothing is. The range of the last
// day is the API's to check: it knows today.
export function dealTimesProblemsOf(
  form: DealTimesForm,
  mode: DealTimesMode,
): DealTimesProblems | null {
  const problems = {
    delivery: form.delivery === '',
    pickup: form.pickup === '',
    reconfirmUntil: mode !== 'change-reconfirmed' && form.reconfirmUntil === '',
  }
  const any = problems.delivery || problems.pickup || problems.reconfirmUntil
  if (!any) return null
  return problems
}

export function dealTimesToSendOf(
  form: DealTimesForm,
  mode: DealTimesMode,
): DealTimesToSend {
  const times = { delivery_time: form.delivery, pickup_time: form.pickup }
  if (mode === 'change-reconfirmed') return times
  return { ...times, reconfirm_until: form.reconfirmUntil }
}

// «Elige un día entre hoy y el sábado 19, el del concierto.»
export function reconfirmUntilErrorOf(deal: DealFacts | undefined): string {
  if (deal === undefined) return ''
  const day = formatWeekdayAndDay(dateOf(deal.terms.gig_date), defaultLocale)
  return texts.deal.times.reconfirmUntilOutOfRange(day)
}
