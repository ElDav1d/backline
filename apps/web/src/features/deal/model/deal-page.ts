import { texts } from '@/shared/texts/es'
import { formatDayOfWeek, formatPrice } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { mapLink, phoneInGroups, phoneLink } from '@/shared/texts/contact'
import type { DealTerms } from './deal-shown'
import { dealShown } from './deal-shown'

// The deal as the API gives it to one of its two parties, as the page needs it.
export interface DealFacts {
  state: string
  reconfirm_by: string | null
  reconfirmed_at: string | null
  cancelled_at: string | null
  supplier_name: string | null
  supplier_phone: string | null
  organizer_phone: string | null
  // Only whoever organizes reads them: they are what tells the two parties
  // apart.
  gig_sheet_link: string | null
  piece_id: number | null
  actions: string[]
  terms: DealTerms
}

export type LabelLevel = 'none' | 'solved' | 'pending' | 'urgent'
export type LabelPictogram = 'check' | 'check-disc' | 'clock' | 'cross'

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
  // Whoever rents the piece, once it is reconfirmed: the day.
  forTheDay: {
    address: { text: string; mapHref: string } | null
    contact: ContactShown | null
  } | null
  // Whoever organizes: whom to call.
  whomToCall: ContactShown | null
  action: { label: string; href: string } | null
}

type Stage =
  | 'not-closed'
  | 'closed'
  | 'to-reconfirm'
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
  if (deal.reconfirmed_at !== null) return 'reconfirmed'
  if (deal.reconfirm_by !== null) return 'to-reconfirm'
  return 'closed'
}

// Every gig is in the clock of its venue, and for now that is Madrid's, as in
// the API.
const VENUE_TIME_ZONE = 'Europe/Madrid'

// «jueves 17 de diciembre»: the day an instant falls on at the venue, as it goes
// inside a sentence.
function dayInSentence(instant: string | null): string {
  if (instant === null) return ''
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: VENUE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date(instant))
    .split('-')
    .map(Number)
  const written = formatDayOfWeek(
    new Date(year ?? 0, (month ?? 1) - 1, day ?? 1),
    defaultLocale,
  )
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

function gigDayInSentence(terms: DealTerms): string {
  const [year, month, day] = terms.gig_date.split('-').map(Number)
  const written = formatDayOfWeek(
    new Date(year ?? 0, (month ?? 1) - 1, day ?? 1),
    defaultLocale,
  )
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

function pieceInSentence(terms: DealTerms): string {
  return terms.piece.toLocaleLowerCase(defaultLocale)
}

// «20 € La primera banda y 20 € La segunda banda».
function sharesOf(terms: DealTerms): string {
  if (terms.share === null || terms.payers.length === 0) return ''
  const t = texts.deal.page
  const share = formatPrice(terms.share, defaultLocale)
  const each = terms.payers.map((band) => t.share(share, band))
  if (each.length === 1) return t.paidBy(each[0] ?? '')
  return t.paidBy(`${each.slice(0, -1).join(', ')} y ${each.at(-1) ?? ''}`)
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
  return `${brings} ${t.paidInHand(price)}${sharesOf(terms)}.`
}

function labelOf(stage: Stage): DealPageShown['label'] {
  const t = texts.deal.page
  if (stage === 'closed') {
    return { level: 'none', pictogram: 'check', word: t.closed }
  }
  if (stage === 'to-reconfirm') {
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

function leadOfSupplier(deal: DealFacts, stage: Stage): string | null {
  const t = texts.deal.page
  if (stage === 'closed') {
    return t.closedSupplier(deal.terms.organizer_name ?? t.organizerUnnamed)
  }
  if (stage === 'to-reconfirm') {
    return t.toReconfirmSupplier(dayInSentence(deal.reconfirm_by))
  }
  if (stage === 'not-reconfirmed') {
    return t.notReconfirmedSupplier(
      dayInSentence(deal.reconfirm_by),
      pieceInSentence(deal.terms),
    )
  }
  return null
}

function leadOfOrganizer(deal: DealFacts, stage: Stage): string | null {
  const t = texts.deal.page
  const supplier = deal.supplier_name ?? ''
  if (stage === 'closed') return t.closedOrganizer(supplier)
  if (stage === 'to-reconfirm') {
    return t.toReconfirmOrganizer(supplier, dayInSentence(deal.reconfirm_by))
  }
  if (stage === 'reconfirmed') {
    return t.reconfirmedOrganizer(supplier, dayInSentence(deal.reconfirmed_at))
  }
  if (stage === 'not-reconfirmed') {
    return t.notReconfirmedOrganizer(supplier, dayInSentence(deal.reconfirm_by))
  }
  return null
}

// The deal in its terms, while it stands.
function dealOf(
  deal: DealFacts,
  stage: Stage,
  organizes: boolean,
): string | null {
  if (stage === 'not-reconfirmed' || stage === 'cancelled') return null
  if (organizes) return dealOfOrganizer(deal)
  return dealShown(deal.terms).deal
}

function contactOf(label: string, phone: string | null): ContactShown | null {
  if (phone === null) return null
  return { label, phone: phoneInGroups(phone), callHref: phoneLink(phone) }
}

function addressOf(terms: DealTerms): { text: string; mapHref: string } | null {
  const text = [terms.venue, terms.address, terms.city]
    .filter((part) => part != null && part !== '')
    .join(', ')
  if (terms.address == null || terms.address === '') return null
  const where = [terms.address, terms.city].filter(
    (part) => part != null && part !== '',
  )
  return { text, mapHref: mapLink(where.join(', ')) }
}

function dayOfSupplier(deal: DealFacts, stage: Stage) {
  if (deal.gig_sheet_link !== null || stage !== 'reconfirmed') return null
  const organizer =
    deal.terms.organizer_name ?? texts.deal.page.organizerUnnamed
  return {
    address: addressOf(deal.terms),
    contact: contactOf(
      texts.deal.page.organizerWho(organizer),
      deal.organizer_phone,
    ),
  }
}

function whomToCallOf(deal: DealFacts, stage: Stage): ContactShown | null {
  if (deal.gig_sheet_link === null) return null
  const standing = ['closed', 'to-reconfirm', 'reconfirmed']
  if (!standing.includes(stage)) return null
  return contactOf(
    texts.deal.page.supplierWho(deal.supplier_name ?? ''),
    deal.supplier_phone,
  )
}

function actionOf(deal: DealFacts, stage: Stage) {
  const cancelled = stage === 'not-reconfirmed' || stage === 'cancelled'
  if (!cancelled || deal.gig_sheet_link === null || deal.piece_id === null) {
    return null
  }
  if (!deal.actions.includes('publish_wanted')) return null
  return {
    label: texts.deal.page.publishAnother,
    href: `/hojas/${deal.gig_sheet_link}/piezas/${String(deal.piece_id)}/se-busca`,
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

// The page of the deal, for whoever is one of its two parties. Whoever
// organizes is the one the API gives the link of the gig sheet.
export function dealPageOf(deal: DealFacts): DealPageShown {
  const organizes = deal.gig_sheet_link !== null
  const stage = stageOf(deal)
  const lead = organizes
    ? leadOfOrganizer(deal, stage)
    : leadOfSupplier(deal, stage)
  return {
    title: deal.terms.piece,
    back: backOf(deal),
    label: labelOf(stage),
    lead,
    deal: dealOf(deal, stage, organizes),
    nextSteps: nextStepsOf(deal, stage),
    forTheDay: dayOfSupplier(deal, stage),
    whomToCall: whomToCallOf(deal, stage),
    action: actionOf(deal, stage),
  }
}

// Who organizes, as the screens of the deal say it, empty while the deal is
// not read.
export function organizerNameOf(
  terms: { organizer_name?: string | null } | null | undefined,
): string {
  return terms?.organizer_name ?? ''
}

// The deal could not be read: nothing was read before, the read failed, and
// the person is not on their way to identify themselves.
export function dealReadFailed(read: {
  data: unknown
  isError: boolean
  mustIdentify: boolean
}): boolean {
  return read.data === undefined && read.isError && !read.mustIdentify
}
