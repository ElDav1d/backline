import type { MessageToSend } from '@/shared/share/message-to-send'
import { texts } from '@/shared/texts/es'
import { formatPrice } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { mapLink, phoneInGroups, phoneLink } from '@/shared/texts/contact'
import { isOverInVenue } from '@/shared/venue-day/venue-day'
import type { DealTerms } from './deal-shown'
import { dealShown } from './deal-shown'
import { agreedOf, type AgreedShown } from './deal-agreed'
import {
  cancelledMessageOf,
  planBStands,
  reconfirmMessageOf,
  type SheetFacts,
} from './deal-message'
import {
  dateInSentence,
  dayInSentence,
  isOneOClock,
  secondDayOf,
  timeShown,
} from './venue-time'
import type { MarkedFacts, MarkedShown, OutcomeShown } from './deal-outcome'
import {
  dealOfOrganizerAfterGig,
  gigOfSupplier,
  markedShownOf,
  outcomeShownOf,
} from './deal-outcome'

export interface PlanBFacts {
  band: string | null
  venue: boolean
  played_with: string | null
}

// The deal as the API gives it to one of its two parties, as the page needs it.
export interface DealFacts {
  id: number
  state: string
  organizer_accepted_at: string | null
  supplier_accepted_at: string | null
  reconfirm_by: string | null
  // The last day to reconfirm, at the venue: `2026-12-17`.
  reconfirm_until: string | null
  reconfirmed_at: string | null
  // The two final times, at the venue: `17:00:00`.
  delivery_time: string | null
  pickup_time: string | null
  // The times that changed since they were reconfirmed.
  changed_times: string[]
  cancelled_at: string | null
  supplier_name: string | null
  supplier_phone: string | null
  organizer_phone: string | null
  // Only whoever organizes reads them: they are what tells the two parties
  // apart.
  gig_sheet_link: string | null
  piece_id: number | null
  // What happens with the piece without a deal: only whoever organizes is
  // given it.
  plan_b: PlanBFacts | null
  actions: string[]
  // What whoever reads the deal marked of the other party, once they did.
  marked: MarkedFacts | null
  terms: DealTerms
}

export type LabelLevel = 'none' | 'solved' | 'pending' | 'urgent'
export type LabelPictogram = 'check' | 'check-disc' | 'clock' | 'cross'

export interface TimesShown {
  delivery: { label: string; value: string }
  pickup: { label: string; value: string }
}

export interface ContactShown {
  label: string
  phone: string
  callHref: string | null
}

// What the page of the deal shows, already written.
export interface DealPageShown {
  title: string
  back: { href: string; name: string } | null
  label: {
    level: LabelLevel
    pictogram: LabelPictogram
    word: string
  } | null
  // What is to be done, in the strong style, and the deal in its terms.
  lead: string | null
  deal: string | null
  // What whoever organizes does once the deal was cancelled.
  nextSteps: string | null
  // What whoever organizes sends by hand: to the lineup once the deal was
  // cancelled, and to whoever rents the piece while it is to be reconfirmed.
  message: MessageToSend | null
  // The two times, while they are to be reconfirmed and, for whoever
  // organizes, once reconfirmed too.
  times: TimesShown | null
  // Whoever rents the piece, once it is reconfirmed: the day.
  forTheDay: {
    times: TimesShown | null
    address: { text: string; mapHref: string } | null
    contact: ContactShown | null
  } | null
  // Whoever organizes: whom to call.
  whomToCall: ContactShown | null
  action: { label: string; href: string; primary: boolean } | null
  // Whoever rents the piece reconfirms the times, with a touch: on the desktop,
  // right under what is to be done (question 167 of the plan).
  reconfirm: boolean
  // The day after the gig, what whoever reads the deal still has to say: whether
  // the other party fulfilled it. Once said, what they marked.
  outcome: OutcomeShown | null
  marked: MarkedShown | null
  // «Todo lo acordado», once the deal was closed.
  agreed: AgreedShown | null
}

type Stage =
  | 'not-closed'
  | 'closed'
  | 'to-reconfirm'
  | 'to-reconfirm-again'
  | 'reconfirmed'
  | 'not-reconfirmed'
  | 'cancelled'
  | 'after-gig'

// Where the deal is. The state of the API says «cancelled» for both causes, and
// only the date of the cancellation tells them apart.
function stageOf(deal: DealFacts): Stage {
  if (deal.state === 'cancelled') {
    return deal.cancelled_at === null ? 'not-reconfirmed' : 'cancelled'
  }
  if (deal.state === 'after_gig' || deal.state === 'outcome_marked') {
    return 'after-gig'
  }
  const closed = new Set(['closed', 'times_set', 'reconfirmed', 'gig_day'])
  if (!closed.has(deal.state)) return 'not-closed'
  if (deal.changed_times.length > 0) return 'to-reconfirm-again'
  if (deal.reconfirmed_at !== null) return 'reconfirmed'
  if (deal.reconfirm_by !== null) return 'to-reconfirm'
  return 'closed'
}

function gigDayInSentence(terms: DealTerms): string {
  return dateInSentence(terms.gig_date)
}

function pieceInSentence(terms: DealTerms): string {
  return terms.piece.toLocaleLowerCase(defaultLocale)
}

function dealOfOrganizer(deal: DealFacts): string {
  const t = texts.deal.page
  const terms = deal.terms
  const price = formatPrice(terms.price ?? '0', defaultLocale)
  const brings = t.dealOrganizer(
    deal.supplier_name ?? '',
    pieceInSentence(terms),
    gigDayInSentence(terms),
  )
  return `${brings} ${t.paidInHand(price)}`
}

// The day after the gig the deal is «Reconfirmado» or, if it never was, or a
// change of its times was not reconfirmed, «Sin reconfirmar»: calm, because
// there is nothing left to do about it (question 205 of the plan).
function labelAfterGigOf(deal: DealFacts): DealPageShown['label'] {
  const t = texts.deal.page
  if (deal.reconfirmed_at !== null && deal.changed_times.length === 0) {
    return { level: 'solved', pictogram: 'check-disc', word: t.reconfirmed }
  }
  return { level: 'none', pictogram: 'clock', word: t.toReconfirm }
}

function labelOf(deal: DealFacts, stage: Stage): DealPageShown['label'] {
  const t = texts.deal.page
  if (stage === 'after-gig') return labelAfterGigOf(deal)
  if (stage === 'closed') {
    return { level: 'none', pictogram: 'check', word: t.closed }
  }
  if (stage === 'to-reconfirm' || stage === 'to-reconfirm-again') {
    return { level: 'pending', pictogram: 'clock', word: t.toReconfirm }
  }
  if (stage === 'reconfirmed') {
    return { level: 'solved', pictogram: 'check-disc', word: t.reconfirmed }
  }
  if (stage === 'not-reconfirmed' || stage === 'cancelled') {
    return { level: 'urgent', pictogram: 'cross', word: t.cancelled }
  }
  return null
}

type ChangedSentences = 'delivery' | 'pickup' | 'both'

// Which of the two times changed since they were reconfirmed.
function changedOf(deal: DealFacts): ChangedSentences {
  if (deal.changed_times.length > 1) return 'both'
  if (deal.changed_times[0] === 'delivery') return 'delivery'
  return 'pickup'
}

function changedForSupplier(deal: DealFacts): string {
  const t = texts.deal.page
  const sentence = {
    delivery: t.deliveryChangedSupplier,
    pickup: t.pickUpChangedSupplier,
    both: t.bothChangedSupplier,
  }[changedOf(deal)]
  return sentence(
    deal.terms.organizer_name ?? t.organizerUnnamed,
    pieceInSentence(deal.terms),
  )
}

function changedForOrganizer(deal: DealFacts): string {
  const t = texts.deal.page
  const sentence = {
    delivery: t.deliveryChangedOrganizer,
    pickup: t.pickUpChangedOrganizer,
    both: t.bothChangedOrganizer,
  }[changedOf(deal)]
  return sentence(deal.supplier_name ?? '', pieceInSentence(deal.terms))
}

// «La primera banda pone la pieza», in one of its three forms (question 257 of
// the plan). `null` in a wanted from before it was asked.
export function planBOf(deal: DealFacts): string | null {
  const t = texts.gigSheet.pieces.planB
  if (deal.plan_b == null) return null
  const { band, venue, played_with: playedWith } = deal.plan_b
  if (band !== null) return t.providedBy(band)
  if (venue) return t.providedByVenue
  if (playedWith === null) return null
  return t.playedWith(playedWith)
}

// «Entra el plan B: La primera banda pone la pieza.»
function planBEntersOf(deal: DealFacts): string | null {
  const planB = planBOf(deal)
  if (planB === null) return null
  return texts.gigSheet.pieces.planBEnters(planB)
}

function notReconfirmedForOrganizer(deal: DealFacts): string {
  const t = texts.deal.page
  const lastDay = deal.reconfirm_until ?? ''
  return t.notReconfirmedOrganizer(
    deal.supplier_name ?? '',
    dateInSentence(deal.reconfirm_until),
    pieceInSentence(deal.terms),
    deal.terms.venue,
    secondDayOf(deal.terms.gig_date, lastDay),
    planBEntersOf(deal),
  )
}

function leadOfSupplier(deal: DealFacts, stage: Stage): string | null {
  const t = texts.deal.page
  if (stage === 'after-gig') return null
  if (stage === 'closed') {
    return t.closedSupplier(deal.terms.organizer_name ?? t.organizerUnnamed)
  }
  if (stage === 'to-reconfirm') {
    return t.toReconfirmSupplier(dateInSentence(deal.reconfirm_until))
  }
  if (stage === 'to-reconfirm-again') return changedForSupplier(deal)
  if (stage === 'not-reconfirmed') {
    return t.notReconfirmedSupplier(
      dateInSentence(deal.reconfirm_until),
      pieceInSentence(deal.terms),
    )
  }
  return null
}

function leadOfOrganizer(deal: DealFacts, stage: Stage): string | null {
  const t = texts.deal.page
  if (stage === 'after-gig') {
    return texts.deal.outcome.gigOrganizer(gigDayInSentence(deal.terms))
  }
  const supplier = deal.supplier_name ?? ''
  if (stage === 'closed') return t.closedOrganizer(supplier)
  if (stage === 'to-reconfirm') {
    return t.toReconfirmOrganizer(
      supplier,
      dateInSentence(deal.reconfirm_until),
    )
  }
  if (stage === 'to-reconfirm-again') return changedForOrganizer(deal)
  if (stage === 'reconfirmed') {
    return t.reconfirmedOrganizer(supplier, dayInSentence(deal.reconfirmed_at))
  }
  if (stage === 'not-reconfirmed') return notReconfirmedForOrganizer(deal)
  return null
}

// What the gig was: for whoever rents the piece, the day, the venue and the
// deal in one paragraph; for whoever organizes, the deal after the day.
function dealAfterGigOf(deal: DealFacts, organizes: boolean): string {
  if (organizes) {
    return dealOfOrganizerAfterGig(deal.terms, deal.supplier_name ?? '')
  }
  return gigOfSupplier(deal.terms, gigDayInSentence(deal.terms))
}

// What is left to say of the deal once the gig was played, and what was said.
function outcomeOf(
  deal: DealFacts,
  stage: Stage,
  organizes: boolean,
): OutcomeShown | null {
  if (stage !== 'after-gig' || !deal.actions.includes('mark_outcome')) {
    return null
  }
  return outcomeShownOf(
    deal.terms,
    organizes,
    deal.supplier_name ?? '',
    deal.terms.organizer_name ?? texts.deal.page.organizerUnnamed,
  )
}

function markedOf(
  deal: DealFacts,
  stage: Stage,
  organizes: boolean,
): MarkedShown | null {
  if (stage !== 'after-gig' || deal.marked === null) return null
  return markedShownOf(
    deal.marked,
    organizes,
    deal.supplier_name ?? '',
    dayInSentence(deal.marked.marked_at),
  )
}

// The deal in its terms, while it stands.
function dealOf(
  deal: DealFacts,
  stage: Stage,
  organizes: boolean,
): string | null {
  if (stage === 'not-reconfirmed' || stage === 'cancelled') return null
  if (stage === 'after-gig') return dealAfterGigOf(deal, organizes)
  if (organizes) return dealOfOrganizer(deal)
  return dealShown(deal.terms).deal
}

function contactOf(label: string, phone: string | null): ContactShown | null {
  if (phone === null) return null
  return { label, phone: phoneInGroups(phone), callHref: phoneLink(phone) }
}

// The street alone: the venue and the city are already in the sentence on top.
// The map is still searched with the city, to find the right street.
function addressOf(terms: DealTerms): { text: string; mapHref: string } | null {
  if (terms.address == null || terms.address === '') return null
  const where = [terms.address, terms.city].filter(
    (part) => part != null && part !== '',
  )
  return { text: terms.address, mapHref: mapLink(where.join(', ')) }
}

function timesOf(deal: DealFacts, organizes: boolean): TimesShown | null {
  if (deal.delivery_time === null || deal.pickup_time === null) return null
  const t = texts.deal.page
  const deliver = organizes ? t.deliverOrganizer : t.deliverSupplier
  const pickUp = organizes ? t.pickUpOrganizer : t.pickUpSupplier
  return {
    delivery: {
      label: deliver(t.at(isOneOClock(deal.delivery_time))),
      value: timeShown(deal.delivery_time),
    },
    pickup: {
      label: pickUp(t.at(isOneOClock(deal.pickup_time))),
      value: timeShown(deal.pickup_time),
    },
  }
}

// The two times, while they are to be reconfirmed. Whoever organizes keeps
// them once reconfirmed too, as the photo draws: they may still change one.
// Whoever rents the piece reads them then in «Para el día».
function timesOnThePageOf(
  deal: DealFacts,
  stage: Stage,
  organizes: boolean,
): TimesShown | null {
  const toReconfirm = stage === 'to-reconfirm' || stage === 'to-reconfirm-again'
  const keepsThem = organizes && stage === 'reconfirmed'
  if (!toReconfirm && !keepsThem) return null
  return timesOf(deal, organizes)
}

function dayOfSupplier(deal: DealFacts, stage: Stage) {
  if (deal.gig_sheet_link !== null || stage !== 'reconfirmed') return null
  const organizer =
    deal.terms.organizer_name ?? texts.deal.page.organizerUnnamed
  return {
    times: timesOf(deal, false),
    address: addressOf(deal.terms),
    contact: contactOf(
      texts.deal.page.organizerWho(organizer),
      deal.organizer_phone,
    ),
  }
}

function whomToCallOf(deal: DealFacts, stage: Stage): ContactShown | null {
  if (deal.gig_sheet_link === null) return null
  const standing = [
    'closed',
    'to-reconfirm',
    'to-reconfirm-again',
    'reconfirmed',
  ]
  if (!standing.includes(stage)) return null
  return contactOf(
    texts.deal.page.supplierWho(deal.supplier_name ?? ''),
    deal.supplier_phone,
  )
}

// Whoever organizes sets the times, the main action, and afterwards may change
// them, which is not: it waits (question 189 of the plan).
function timesActionOf(deal: DealFacts, stage: Stage) {
  if (!deal.actions.includes('set_final_times')) return null
  const href = `/tratos/${String(deal.id)}/horarios`
  if (stage === 'closed') {
    return { label: texts.deal.page.setTimes, href, primary: true }
  }
  return { label: texts.deal.page.changeTimes, href, primary: false }
}

function actionOf(deal: DealFacts, stage: Stage) {
  const cancelled = stage === 'not-reconfirmed' || stage === 'cancelled'
  if (deal.gig_sheet_link === null) return null
  if (!cancelled) return timesActionOf(deal, stage)
  if (deal.piece_id === null) return null
  if (!deal.actions.includes('publish_wanted')) return null
  return {
    label: texts.deal.page.publishAnother,
    href: `/hojas/${deal.gig_sheet_link}/piezas/${String(deal.piece_id)}/se-busca`,
    primary: true,
  }
}

function backOf(deal: DealFacts): DealPageShown['back'] {
  if (deal.gig_sheet_link === null) return null
  return {
    href: `/hojas/${deal.gig_sheet_link}`,
    name: deal.terms.venue ?? texts.gigSheet.open.title,
  }
}

function nextStepsOf(deal: DealFacts, stage: Stage): string | null {
  const cancelled = stage === 'not-reconfirmed' || stage === 'cancelled'
  if (!cancelled || deal.gig_sheet_link === null) return null
  return texts.deal.page.organizerNextSteps
}

// What the page knows besides the deal, for the messages that are sent.
export interface AroundTheDeal {
  // The gig sheet, once it is read.
  sheet: SheetFacts | undefined
  now: Date
  // The one of the page, for the links.
  origin: string
}

// A cancelled deal stays cancelled for ever: its message is only for while the
// gig is still to come and the plan B is what happens with the piece.
function messageOf(
  deal: DealFacts,
  stage: Stage,
  { sheet, now, origin }: AroundTheDeal,
): MessageToSend | null {
  if (deal.gig_sheet_link === null) return null
  if (isOverInVenue(deal.terms.gig_date, now)) return null
  if (stage === 'not-reconfirmed' || stage === 'cancelled') {
    if (!planBStands(deal, sheet)) return null
    return cancelledMessageOf(deal, deal.gig_sheet_link, origin)
  }
  if (stage === 'to-reconfirm') return reconfirmMessageOf(deal, false, origin)
  if (stage === 'to-reconfirm-again') {
    return reconfirmMessageOf(deal, true, origin)
  }
  return null
}

function agreedOnThePageOf(deal: DealFacts, stage: Stage): AgreedShown | null {
  if (stage === 'not-closed') return null
  return agreedOf(deal, deal.gig_sheet_link !== null)
}

// The page of the deal, for whoever is one of its two parties. Whoever
// organizes is the one the API gives the link of the gig sheet.
export function dealPageOf(
  deal: DealFacts,
  around: AroundTheDeal,
): DealPageShown {
  const organizes = deal.gig_sheet_link !== null
  const stage = stageOf(deal)
  const lead = organizes
    ? leadOfOrganizer(deal, stage)
    : leadOfSupplier(deal, stage)
  return {
    title: deal.terms.piece,
    back: backOf(deal),
    label: labelOf(deal, stage),
    lead,
    deal: dealOf(deal, stage, organizes),
    nextSteps: nextStepsOf(deal, stage),
    message: messageOf(deal, stage, around),
    times: timesOnThePageOf(deal, stage, organizes),
    forTheDay: dayOfSupplier(deal, stage),
    whomToCall: whomToCallOf(deal, stage),
    action: actionOf(deal, stage),
    reconfirm: !organizes && deal.actions.includes('reconfirm'),
    outcome: outcomeOf(deal, stage, organizes),
    marked: markedOf(deal, stage, organizes),
    agreed: agreedOnThePageOf(deal, stage),
  }
}

// Why the times could not be reconfirmed: it failed, or there was no signal.
export type ReconfirmFailure = 'failed' | 'offline'

// The two times whoever rents the piece has in front of them, which is what
// they reconfirm.
export function timesSeenOf(deal: DealFacts | undefined): {
  delivery_time: string
  pickup_time: string
} {
  if (deal === undefined) return { delivery_time: '', pickup_time: '' }
  return {
    delivery_time: deal.delivery_time ?? '',
    pickup_time: deal.pickup_time ?? '',
  }
}

// Whoever is refused may only lack a session: they identify themselves and
// come back. Back with one and still refused, they are not a party.
export function mustIdentifyFor(
  refused: boolean,
  comesIdentified: boolean,
): boolean {
  return refused && !comesIdentified
}

// The gig sheet to read besides the deal: only a cancelled one needs it, to
// know whether its plan B still stands, and only whoever organizes has it.
export function sheetToReadOf(deal: DealFacts | undefined): string | null {
  if (deal?.state !== 'cancelled') return null
  return deal.gig_sheet_link
}

// What of the page is sent by hand, if there is something.
export function messageToSendOf(
  deal: DealPageShown | null,
): MessageToSend | null {
  if (deal === null) return null
  return deal.message
}

export function dealPageShownOf(
  deal: DealFacts | undefined,
  around: AroundTheDeal,
): DealPageShown | null {
  if (deal === undefined) return null
  return dealPageOf(deal, around)
}

// Why to say that the times could not be reconfirmed: not when the deal, read
// again, no longer asks for it, as when it was reconfirmed and the answer got
// lost.
export function reconfirmFailureShownOf(
  failure: ReconfirmFailure | null,
  deal: DealPageShown | null,
): ReconfirmFailure | null {
  if (deal === null || !deal.reconfirm) return null
  return failure
}

// Whether to say that the outcome could not be saved: not when the deal, read
// again, says it was marked, whether the answer got lost or it was marked
// elsewhere.
export function markFailedShownOf(
  markFailed: boolean,
  deal: DealPageShown | null,
): boolean {
  if (deal === null) return false
  return markFailed && deal.outcome !== null
}

// The turn the sentence that says what was marked takes the focus: once it is
// there, after marking from this page.
export function markedTurnOf(
  deal: DealPageShown | null,
  marks: number,
): number {
  if (deal === null || deal.marked === null) return 0
  return marks
}

// The turn the label that says «Reconfirmado» takes the focus: once it is
// there, after reconfirming from this page.
export function reconfirmedTurnOf(
  deal: DealPageShown | null,
  reconfirms: number,
): number {
  if (deal === null || deal.label?.level !== 'solved') return 0
  return reconfirms
}
