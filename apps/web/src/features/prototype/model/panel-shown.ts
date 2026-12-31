import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayOfWeek } from '@/shared/texts/format'
import { dealPathOf, gigSheetPathOf, wantedPathOf } from './paths'

// PROTOTYPE (#563). What the panel says of an account, as the API gives it.
export type ReputationState = 'trusted' | 'unknown' | 'questioned'

interface AccountRead {
  email: string
  name: string
  role: 'organizer' | 'supplier'
  zone?: string | null
  with_google: boolean
  reputation: { state: ReputationState; fulfilled: number; failed: number }
  replies: readonly {
    wanted_id: number
    piece: string
    gig_date: string
    city?: string | null
    deal_id?: number | null
  }[]
}

export interface ReputationShown {
  state: ReputationState
  // «De fiar», «Por conocer» or «En entredicho».
  word: string
  text: string
  counts: string
}

export interface ReplyShown {
  key: string
  href: string
  piece: string
  where: string
  // «Hay trato» or «Sin elegir».
  word: string
  withDeal: boolean
}

export interface PanelShown {
  hello: string
  isOrganizer: boolean
  isSupplier: boolean
  role: string
  email: string
  zone: string | null
  entry: string
  reputation: ReputationShown
  replies: ReplyShown[]
  noReplies: boolean
}

// The day of a gig is a day at the venue, not an instant.
function dayOf(gigDate: string): string {
  return formatDayOfWeek(new Date(`${gigDate}T12:00:00`), defaultLocale)
}

function countsOf(fulfilled: number, failed: number): string {
  const t = texts.prototype.panel.reputation
  if (fulfilled + failed === 0) return t.none
  return t.counts(fulfilled, failed)
}

function reputationOf(read: AccountRead['reputation']): ReputationShown {
  const said = texts.prototype.reputation[read.state]
  return {
    state: read.state,
    word: said.word,
    text: said.text,
    counts: countsOf(read.fulfilled, read.failed),
  }
}

function replyOf(reply: AccountRead['replies'][number]): ReplyShown {
  const t = texts.prototype
  const where = t.board.where(
    reply.city ?? t.board.noCity,
    dayOf(reply.gig_date),
  )
  const key = String(reply.wanted_id)
  const deal = reply.deal_id ?? null
  if (deal === null) {
    return {
      key,
      href: wantedPathOf(reply.wanted_id),
      piece: reply.piece,
      where,
      word: t.panel.supplier.replies.waiting,
      withDeal: false,
    }
  }
  return {
    key,
    href: dealPathOf(deal),
    piece: reply.piece,
    where,
    word: t.panel.supplier.replies.deal,
    withDeal: true,
  }
}

export function panelShownOf(read: AccountRead | undefined): PanelShown | null {
  const t = texts.prototype.panel.account
  if (read === undefined) return null
  const isOrganizer = read.role === 'organizer'
  const role = () => {
    if (isOrganizer) return t.asOrganizer
    return t.asSupplier
  }
  const entry = () => {
    if (read.with_google) return t.withGoogle
    return t.withPassword
  }
  return {
    hello: texts.prototype.panel.hello(read.name),
    isOrganizer,
    isSupplier: !isOrganizer,
    role: role(),
    email: read.email,
    zone: read.zone ?? null,
    entry: entry(),
    reputation: reputationOf(read.reputation),
    replies: read.replies.map(replyOf),
    noReplies: read.replies.length === 0,
  }
}

// The zone to look for wanted in: none for whoever organizes.
export function zoneSearchOf(read: AccountRead | undefined): {
  city: string
  piece: string
} {
  if (read === undefined) return { city: '', piece: '' }
  return { city: read.zone ?? '', piece: '' }
}

export function hasZone(read: AccountRead | undefined): boolean {
  if (read === undefined) return false
  return read.role === 'supplier'
}

export function organizes(read: AccountRead | undefined): boolean {
  if (read === undefined) return false
  return read.role === 'organizer'
}

interface GigListed {
  link: string
  gig_date: string
  venue: string | null
  city: string | null
  pieces: number
  resolved: number
  to_mark: object | null
}

export interface GigShown {
  link: string
  href: string
  title: string
  day: string
  datum: string
  // «Todo resuelto» or «Falta algo», and nothing in a gig without pieces.
  word: string | null
  solved: boolean
}

export interface GigsShown {
  upcoming: GigShown[]
  none: boolean
  // «2 conciertos ya pasados, 1 con el resultado por marcar.»
  past: string | null
}

// A gig is named by its city; without one, by its venue.
function titleOf(gig: GigListed): string {
  if (gig.city !== null) return gig.city
  return gig.venue ?? texts.prototype.panel.organizer.noCity
}

function gigOf(gig: GigListed): GigShown {
  const t = texts.prototype.panel.organizer
  const solved = gig.pieces > 0 && gig.resolved === gig.pieces
  const word = () => {
    if (gig.pieces === 0) return null
    if (solved) return t.allSolved
    return t.missing
  }
  return {
    link: gig.link,
    href: gigSheetPathOf(gig.link),
    title: titleOf(gig),
    day: dayOf(gig.gig_date),
    datum: t.resolved(gig.resolved, gig.pieces),
    word: word(),
    solved,
  }
}

export function gigsShownOf(
  list:
    { upcoming: readonly GigListed[]; past: readonly GigListed[] } | undefined,
): GigsShown | null {
  const t = texts.prototype.panel.organizer
  if (list === undefined) return null
  const toMark = list.past.filter((gig) => gig.to_mark !== null).length
  const past = () => {
    if (list.past.length === 0) return null
    return t.past(list.past.length, toMark)
  }
  return {
    upcoming: list.upcoming.map(gigOf),
    none: list.upcoming.length === 0 && list.past.length === 0,
    past: past(),
  }
}

interface Read {
  isPending: boolean
  isError: boolean
  fetchStatus?: string
}

// A read that was not asked for is pending and idle: it is not being waited
// for.
export function waitingFor(read: Read): boolean {
  return read.isPending && read.fetchStatus !== 'idle'
}

export function gigsFailedOf(read: Read): string | undefined {
  if (!read.isError) return undefined
  return texts.prototype.panel.organizer.failed
}

export function zoneFailedOf(read: Read): string | undefined {
  if (!read.isError) return undefined
  return texts.prototype.panel.supplier.zone.failed
}

// What the title of the panel says: the name of whoever it is of, once read.
export function panelTitleOf(panel: PanelShown | null): string {
  if (panel === null) return texts.prototype.panel.title
  return panel.hello
}

// What the panel is in: being read, of someone without a session, of a
// session without an account, failed, or read.
export type PanelState =
  'loading' | 'no-session' | 'no-account' | 'failed' | 'read'

export function panelStateOf(
  read: Read,
  notSignedIn: boolean,
  noAccount: boolean,
): PanelState {
  if (notSignedIn) return 'no-session'
  if (noAccount) return 'no-account'
  if (read.isError) return 'failed'
  if (read.isPending) return 'loading'
  return 'read'
}

export function mustEnter(state: PanelState): boolean {
  return state === 'no-session'
}
