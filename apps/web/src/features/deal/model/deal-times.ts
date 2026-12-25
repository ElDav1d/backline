import { texts } from '@/shared/texts/es'
import { formatDayOfWeek } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { planBOf, type DealFacts } from './deal-page'
import { atTheVenue, dayOf, secondDayOf } from './venue-time'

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
  // The deal in its terms or, once reconfirmed, what a change does.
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

function sentenceOf(deal: DealFacts): string {
  const terms = deal.terms
  const day = formatDayOfWeek(dayOf(terms.gig_date), defaultLocale)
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
  return [t.notCancelled]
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
    return t.reconfirmUntilHelp(supplier, planBOf(deal))
  }
  // Once reconfirmed, the photo opens with what a change does, in the place of
  // the deal in its terms.
  const sentence = () => {
    if (mode === 'change-reconfirmed') return t.reconfirmedAlready(supplier)
    return sentenceOf(deal)
  }
  return {
    mode,
    title: mode === 'set' ? t.set : t.change,
    sentence: sentence(),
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
// of the gig. A new one each time, so that the focus goes to it each time.
export function reconfirmUntilOutOfRange(): DealTimesProblems {
  return { delivery: false, pickup: false, reconfirmUntil: true }
}

// The field the focus goes to: the first one with an error.
export function fieldToFocusOf(
  problems: DealTimesProblems | null,
): keyof DealTimesForm | null {
  if (problems === null) return null
  if (problems.delivery) return 'delivery'
  if (problems.pickup) return 'pickup'
  if (problems.reconfirmUntil) return 'reconfirmUntil'
  return null
}

// What the form shows: what was written, and until then what the deal has.
export function dealTimesFormShownOf(
  edited: DealTimesForm | null,
  deal: DealFacts | undefined,
): DealTimesForm {
  if (edited !== null) return edited
  return dealTimesFormOf(deal)
}

// Today at the venue, `2026-12-17`: what the device's time zone says never
// decides a day, as in the API.
function todayAtTheVenue(now: Date): string {
  return atTheVenue(now.toISOString()).date
}

// Whether the last day is missing or does not fall between today and the day
// of the gig, both included, as the API checks it.
function isWrongLastDay(day: string, now: Date, gigDate: string): boolean {
  return day === '' || day < todayAtTheVenue(now) || day > gigDate
}

// What is wrong before sending, all at once, or `null` if nothing is.
export function dealTimesProblemsOf(
  form: DealTimesForm,
  deal: DealFacts,
  now: Date,
): DealTimesProblems | null {
  const asked = dealTimesModeOf(deal) !== 'change-reconfirmed'
  const problems = {
    delivery: form.delivery === '',
    pickup: form.pickup === '',
    reconfirmUntil:
      asked && isWrongLastDay(form.reconfirmUntil, now, deal.terms.gig_date),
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
export function reconfirmUntilErrorOf(
  deal: DealFacts | undefined,
  now: Date,
): string {
  if (deal === undefined) return ''
  const day = secondDayOf(deal.terms.gig_date, todayAtTheVenue(now))
  return texts.deal.times.reconfirmUntilOutOfRange(day)
}
