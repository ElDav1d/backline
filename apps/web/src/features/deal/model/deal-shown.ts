import { texts } from '@/shared/texts/es'
import { formatDayOfWeek, formatPrice } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'

// What the deal says, as the API gives it to both parties before accepting.
export interface DealTerms {
  piece: string
  reply_piece: string | null
  reply_specs: string | null
  price: string | null
  // The day of the gig, `2030-02-01`, at the venue.
  gig_date: string
  venue: string | null
  city: string | null
  address: string | null
  organizer_name: string | null
  payers: string[]
  share: string | null
  supplier_email: string | null
  // Whether somebody of the lineup knows whoever rents the piece.
  vouched: boolean
}

// What may still be read of a deal its replier may no longer read.
export interface DealGone {
  gig_date: string
  venue?: string | null
  city?: string | null
  piece: string
  specs?: string | null
  organizer_name?: string | null
}

function dayOf(written: string): Date {
  const [year, month, day] = written.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

function lowerFirst(written: string): string {
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

function upperFirst(written: string): string {
  return written.charAt(0).toLocaleUpperCase(defaultLocale) + written.slice(1)
}

function joined(parts: (string | null | undefined)[]): string | null {
  const written = parts.filter((part) => part != null && part !== '')
  if (written.length === 0) return null
  return written.join(', ')
}

// «La primera banda y La segunda banda», «A, B y C».
function bandsShown(bands: string[]): string {
  if (bands.length === 1) return bands[0] ?? ''
  return `${bands.slice(0, -1).join(', ')} y ${bands.at(-1) ?? ''}`
}

function priceShown(price: string | null): string {
  if (price === null) return ''
  return formatPrice(price, defaultLocale)
}

// The deal already written for the screen that accepts it.
export interface DealShown {
  // «Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, …»
  deal: string
  // The piece whoever replied wrote, and how it is.
  piece: string
  handOver: string
  // The money in a paragraph, and who pays what if something breaks in
  // another.
  money: string
  broken: string
  // Whoever organizes, by name: «Ana».
  organizer: string
  email: string
}

function moneyOf(terms: DealTerms): string {
  const t = texts.deal.accept
  const inHand = t.inHand(priceShown(terms.price))
  if (terms.payers.length > 1 && terms.share !== null) {
    return `${inHand} ${t.paidByMany(bandsShown(terms.payers), priceShown(terms.share))}`
  }
  if (terms.payers.length === 1) {
    return `${inHand} ${t.paidByOne(terms.payers[0] ?? '')}`
  }
  return inHand
}

// «Pantalla de bajo 4×10, a 8 Ω. Con ruedas.»: what whoever replied wrote of
// the piece, and how it is, as its reply says it to whoever organizes.
function pieceOf(terms: DealTerms): string {
  const piece = upperFirst(terms.reply_piece ?? terms.piece)
  if (terms.reply_specs === null || terms.reply_specs === '') return `${piece}.`
  return `${piece} ${terms.reply_specs}`
}

function placeOf(terms: DealTerms): string | null {
  if (terms.venue == null) return joined([terms.city])
  if (terms.city == null) return terms.venue
  return `${terms.venue}, en ${terms.city}`
}

export function dealShown(terms: DealTerms): DealShown {
  const t = texts.deal.accept
  const day = lowerFirst(formatDayOfWeek(dayOf(terms.gig_date), defaultLocale))
  return {
    deal: t.deal(
      terms.piece.toLocaleLowerCase(defaultLocale),
      placeOf(terms),
      day,
      priceShown(terms.price),
    ),
    piece: pieceOf(terms),
    handOver: t.handOverWhere(
      joined([terms.venue, terms.address, terms.city]) ?? '',
    ),
    money: moneyOf(terms),
    broken: t.broken,
    organizer: terms.organizer_name ?? '',
    email: terms.supplier_email ?? '',
  }
}

export type GoneCase = 'withdrawn' | 'expired' | 'declined'

export interface DealGoneShown {
  said: string
  dayAndPlace: string
  piece: string
}

function saidOf(gone: GoneCase, organizer: string): string {
  const t = texts.deal.accept
  if (gone === 'withdrawn') return t.withdrawn
  if (gone === 'expired') return t.expired
  return t.declined(organizer)
}

export function dealGoneShown(gone: GoneCase, read: DealGone): DealGoneShown {
  const day = formatDayOfWeek(dayOf(read.gig_date), defaultLocale)
  const piece = joined([read.piece]) ?? ''
  const specs = read.specs ?? ''
  const pieceLine = () => {
    if (specs === '') return `${upperFirst(piece)}.`
    return `${upperFirst(piece)} ${specs}`
  }
  return {
    said: saidOf(gone, read.organizer_name ?? ''),
    dayAndPlace: texts.deal.accept.dayAndPlace(
      upperFirst(day),
      joined([read.venue, read.city]),
    ),
    piece: pieceLine(),
  }
}

// What whoever rents the piece writes to accept it.
export interface AcceptForm {
  name: string
  phone: string
}

export interface AcceptProblems {
  name: boolean
  phone: boolean
}

export function acceptProblemsOf(form: AcceptForm): AcceptProblems {
  return { name: form.name.trim() === '', phone: form.phone.trim() === '' }
}

export function hasAcceptProblems(problems: AcceptProblems): boolean {
  return problems.name || problems.phone
}

// What opening the link gives, as the screen reads it.
export type DealLinkFacts =
  | { kind: 'open'; deal: { terms: DealTerms } }
  | { kind: 'gone'; code: string; gone: DealGone }
  | { kind: 'closed-link' }

const GONE: Record<string, GoneCase> = {
  deal_choice_withdrawn: 'withdrawn',
  deal_expired: 'expired',
  deal_declined: 'declined',
}

// The deal to accept, once the link opened it.
export function dealOfLink(read: DealLinkFacts | undefined): DealShown | null {
  if (read?.kind !== 'open') return null
  return dealShown(read.deal.terms)
}

// What may still be read of a deal that is gone for whoever opened the link.
export function goneOfLink(
  read: DealLinkFacts | undefined,
): DealGoneShown | null {
  if (read?.kind !== 'gone') return null
  return dealGoneShown(GONE[read.code] ?? 'withdrawn', read.gone)
}

// What whoever was chosen is asked once the link opened the deal, as it is
// written inside the sentences of the screen.
export interface DeclineShown {
  // The piece, as it is written after «tu».
  piece: string
  // Whoever organizes, by name, who is told.
  organizer: string
}

export function declineShownOf(
  read: DealLinkFacts | undefined,
): DeclineShown | null {
  if (read?.kind !== 'open') return null
  const { terms } = read.deal
  return {
    piece: terms.piece.toLocaleLowerCase(defaultLocale),
    organizer: terms.organizer_name ?? texts.deal.page.organizerUnnamed,
  }
}

// Why the sentences to decline are not written: the link is still opening, or
// it did not open the deal, or it does not let it be declined any more.
export function declineUnavailableOf(
  read: DealLinkFacts | undefined,
  failed: boolean,
): 'loading' | 'failed' | null {
  if (read?.kind === 'open') return null
  if (failed || read !== undefined) return 'failed'
  return 'loading'
}
