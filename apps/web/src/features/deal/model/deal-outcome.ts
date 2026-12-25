import { texts } from '@/shared/texts/es'
import { formatPrice } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import type { DealTerms } from './deal-shown'

// What a party marked of the other one, as the API tells it to whoever marked
// it: never what the other party marked.
export interface MarkedFacts {
  outcome: string
  reasons: string[]
  // What they wrote, if they did.
  note: string | null
  // Missing in what was marked before the day was kept.
  marked_at: string | null
}

export type OutcomeChoice = 'fulfilled' | 'failed'

// What whoever marks has chosen so far: the outcome, the reasons ticked and
// the text, which is optional.
export interface OutcomeForm {
  choice: OutcomeChoice | null
  reasons: string[]
  note: string
}

export const emptyOutcomeForm: OutcomeForm = {
  choice: null,
  reasons: [],
  note: '',
}

// What is wrong with the form: no choice, or a failure with no reason.
export interface OutcomeProblems {
  choice: boolean
  reasons: boolean
}

// What the API takes.
export interface OutcomeToSend {
  outcome: OutcomeChoice
  reasons: string[]
  note: string
}

// The most the text lets be written, which is what the API takes.
export const outcomeNoteLimit = 2000

// What the form of the outcome says, already written, for whoever marks it.
export interface OutcomeShown {
  question: string
  whatIs: string
  promise: string
  reasons: { value: string; label: string }[]
}

function lower(text: string): string {
  return text.toLocaleLowerCase(defaultLocale)
}

function priceOf(terms: DealTerms): string {
  return formatPrice(terms.price ?? '0', defaultLocale)
}

// «20 € de La primera banda y 20 € de La segunda banda».
function sharesOfOutcome(terms: DealTerms): string {
  if (terms.share === null || terms.payers.length === 0) return ''
  const t = texts.deal.outcome
  const share = formatPrice(terms.share, defaultLocale)
  const each = terms.payers.map((band) => t.share(share, band))
  const last = each.at(-1) ?? ''
  if (each.length === 1) return t.sharedBy(last)
  return t.sharedBy(`${each.slice(0, -1).join(', ')}${t.and}${last}`)
}

// What the gig was, for whoever rents the piece: the day, the venue and the
// deal in one paragraph.
export function gigOfSupplier(terms: DealTerms, day: string): string {
  return texts.deal.outcome.gigSupplier(
    day,
    terms.venue,
    lower(terms.piece),
    priceOf(terms),
  )
}

// And for whoever organizes: the day, strong, and then the deal.
export function dealOfOrganizerAfterGig(
  terms: DealTerms,
  supplier: string,
): string {
  const t = texts.deal.outcome
  const brought = t.dealOrganizer(supplier, lower(terms.piece), priceOf(terms))
  return `${brought}${sharesOfOutcome(terms)}.`
}

export function outcomeShownOf(
  terms: DealTerms,
  organizes: boolean,
  supplier: string,
  organizer: string,
): OutcomeShown {
  const t = texts.deal.outcome
  if (organizes) {
    return {
      question: t.questionOrganizer(supplier),
      whatIs: t.whatIsOrganizer(lower(terms.piece)),
      promise: t.promise(supplier),
      reasons: Object.entries(t.organizerReasons).map(([value, label]) => ({
        value,
        label,
      })),
    }
  }
  return {
    question: t.questionSupplier,
    whatIs: t.whatIsSupplier(priceOf(terms), lower(terms.piece)),
    promise: t.promise(organizer),
    reasons: Object.entries(t.supplierReasons).map(([value, label]) => ({
      value,
      label,
    })),
  }
}

// What was marked, already written, for whoever marked it: the sentence and,
// if they wrote something, their text.
export interface MarkedShown {
  sentence: string
  wrote: string | null
}

// The reasons in the sentence, one after the other. «Otro motivo» says nothing
// on its own: next to others it goes last, whenever it was ticked.
function reasonsInSentence(reasons: string[], organizes: boolean): string {
  const t = texts.deal.outcome
  const words: Record<string, string> = organizes
    ? t.organizerReasonsInSentence
    : t.supplierReasonsInSentence
  const said = reasons
    .filter((reason) => reason !== 'other')
    .map((reason) => words[reason] ?? '')
  if (said.length === 0) return ''
  if (reasons.includes('other')) said.push(t.somethingElse)
  const last = said.at(-1) ?? ''
  if (said.length === 1) return last
  return `${said.slice(0, -1).join(', ')}${t.and}${last}`
}

export function markedShownOf(
  marked: MarkedFacts,
  organizes: boolean,
  supplier: string,
  day: string,
): MarkedShown {
  const wrote = () => {
    if (marked.note === null) return null
    return texts.deal.outcome.wrote(marked.note)
  }
  return {
    sentence: markedSentenceOf(marked, organizes, supplier, day),
    wrote: wrote(),
  }
}

function markedSentenceOf(
  marked: MarkedFacts,
  organizes: boolean,
  supplier: string,
  day: string,
): string {
  const t = texts.deal.outcome
  const who = organizes ? supplier : t.theLineup
  const when = day === '' ? '' : t.onDay(day)
  if (marked.outcome !== 'failed') {
    if (organizes) return t.markedFulfilledOrganizer(who, when)
    return t.markedFulfilledSupplier(who, when)
  }
  const reasons = reasonsInSentence(marked.reasons, organizes)
  if (reasons === '') return t.markedFailedOnly(who, when)
  return t.markedFailed(who, when, reasons)
}

export function outcomeProblemsOf(form: OutcomeForm): OutcomeProblems | null {
  if (form.choice === null) return { choice: true, reasons: false }
  if (form.choice === 'failed' && form.reasons.length === 0) {
    return { choice: false, reasons: true }
  }
  return null
}

// A reason ticked or unticked, in the order of the list that was ticked.
export function reasonsToggledOf(
  reasons: string[],
  reason: string,
  checked: boolean,
): string[] {
  const others = reasons.filter((each) => each !== reason)
  if (!checked) return others
  return [...others, reason]
}

// The reasons and the text go only with a failure.
export function outcomeToSendOf(form: OutcomeForm): OutcomeToSend {
  if (form.choice === 'failed') {
    return { outcome: 'failed', reasons: form.reasons, note: form.note }
  }
  return { outcome: 'fulfilled', reasons: [], note: '' }
}

// What is still wrong once the form changed: a problem goes away as soon as
// what it asked for is done.
export function problemsLeftOf(
  form: OutcomeForm,
  problems: OutcomeProblems | null,
): OutcomeProblems | null {
  if (problems === null) return null
  if (problems.reasons && form.reasons.length === 0) return problems
  return null
}
