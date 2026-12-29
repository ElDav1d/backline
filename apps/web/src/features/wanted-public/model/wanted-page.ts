import { texts } from '@/shared/texts/es'
import { formatDayOfWeek } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { boardAddress } from './board-address'

// What the public page of a wanted shows, from what the API answered to
// whoever has no session: the wanted while it admits replies, or why it no
// longer does.

export type ClosedReason =
  'wanted_closed_by_deal' | 'wanted_expired' | 'wanted_closed_by_organizer'

export interface OpenWanted {
  id: number
  piece: string
  specs?: string | null
  // The day of the gig, `2030-02-01`, at the venue.
  gig_date: string
  venue?: string | null
  city?: string | null
  // The instant until which it admits replies.
  deadline: string
}

export type Found =
  | { kind: 'open'; wanted: OpenWanted }
  | { kind: 'closed'; reason: ClosedReason }

export type ClosedState = 'closed-deal' | 'closed-expired' | 'closed-withdrawn'

export interface OpenShown {
  piece: string
  city: string | null
  // «Sábado 19 de diciembre, en La sala.»
  dayAndVenue: string
  specs: string | null
  // «El sábado 12 de diciembre»
  deadline: string
  replyHref: string
  // The board of its city, if it has one.
  board: { href: string; text: string } | null
}

export type PageShown =
  { open: OpenShown; closed: null } | { open: null; closed: ClosedState }

const CLOSED: Record<ClosedReason, ClosedState> = {
  wanted_closed_by_deal: 'closed-deal',
  wanted_expired: 'closed-expired',
  wanted_closed_by_organizer: 'closed-withdrawn',
}

export function isClosedReason(code: unknown): code is ClosedReason {
  return typeof code === 'string' && code in CLOSED
}

// Every gig is in the clock of its venue, and for now that is Madrid's, as in
// the API: what the device's clock says never decides a day.
const VENUE_TIME_ZONE = 'Europe/Madrid'

// A day written `2030-02-01`, as a date of the clock that formats it.
export function dayOf(written: string): Date {
  const [year, month, day] = written.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

// The day an instant falls on, at the venue.
function dayInVenue(instant: Date): Date {
  return dayOf(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: VENUE_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(instant),
  )
}

// «sábado 12 de diciembre»: the day of the week, as it goes inside a sentence.
function inSentence(day: Date): string {
  const written = formatDayOfWeek(day, defaultLocale)
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

// The day of the gig and the venue: «Sábado 19 de diciembre, en La sala.»
function dayAndVenue(gigDate: string, venue?: string | null): string {
  const day = formatDayOfWeek(dayOf(gigDate), defaultLocale)
  return venue == null ? `${day}.` : texts.wantedPublic.dayAndVenue(day, venue)
}

// The link to what else is wanted in its city.
function boardLinkOf(city?: string | null): OpenShown['board'] {
  if (city == null) return null
  return {
    href: boardAddress(city),
    text: texts.wantedPublic.moreInCity(city),
  }
}

// A page saved while the wanted admitted replies is not shown once its
// deadline has passed: nobody regenerates it that day.
export function pageOf(found: Found, now: Date): PageShown {
  if (found.kind === 'closed')
    return { open: null, closed: CLOSED[found.reason] }
  const { wanted } = found
  const deadline = new Date(wanted.deadline)
  if (now.getTime() >= deadline.getTime())
    return { open: null, closed: 'closed-expired' }
  return {
    open: {
      piece: wanted.piece,
      city: wanted.city ?? null,
      dayAndVenue: dayAndVenue(wanted.gig_date, wanted.venue),
      specs: wanted.specs ?? null,
      deadline: texts.wantedPublic.deadlineDay(
        inSentence(dayInVenue(deadline)),
      ),
      replyHref: `/se-busca/${String(wanted.id)}/responder`,
      board: boardLinkOf(wanted.city),
    },
    closed: null,
  }
}

// What the card of a wanted that admits replies says: «Se busca», the piece,
// the city and the day. A closed one has no card.
export interface CardShown {
  piece: string
  city: string | null
  // «Sábado 19 de diciembre»
  day: string
  alt: string
}

export function cardOf(found: Found, now: Date): CardShown | null {
  if (found.kind === 'closed') return null
  const { wanted } = found
  if (now.getTime() >= new Date(wanted.deadline).getTime()) return null
  const day = formatDayOfWeek(dayOf(wanted.gig_date), defaultLocale)
  return {
    piece: wanted.piece,
    city: wanted.city ?? null,
    day,
    alt: texts.wantedPublic.cardAlt(
      wanted.piece,
      wanted.city ?? null,
      inSentence(dayOf(wanted.gig_date)),
    ),
  }
}

// The title of the page while it admits replies: «Se busca Pantalla de bajo».
export function titleOf(found: Found, now: Date): string | null {
  const { open } = pageOf(found, now)
  if (open === null) return null
  return texts.wantedPublic.title(open.piece)
}

// The width the texts of the card have, in its pixels.
const CARD_TEXT_WIDTH = 1056

// A text of the card that does not fit across goes down in size until it fits
// on one line. `ems` is how wide it is at a size of one.
export function fittedSize(size: number, ems: number): number {
  if (ems * size <= CARD_TEXT_WIDTH) return size
  return Math.floor(CARD_TEXT_WIDTH / ems)
}
