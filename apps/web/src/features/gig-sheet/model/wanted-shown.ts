import {
  planBMessageOf,
  type MessageToSend,
} from '@/shared/share/message-to-send'
import { texts } from '@/shared/texts/es'
import {
  formatDayOfWeek,
  formatPrice,
  pluralCategory,
} from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { dayInVenue, isOverInVenue } from '@/shared/venue-day/venue-day'
import { bandNameOf } from './bands'
import { dayOf } from './gig-sheet-form'
import { planBShown, type PlanBFacts } from './plan-b'

// What the gig sheet says of the piece that is asked for.
export interface WantedSheetFacts {
  link: string
  // The day of the gig, `2026-12-19`, at the venue.
  gig_date: string
  venue: string | null
  contact_name?: string | null
  contact_phone?: string | null
  actions: string[]
  bands: { id: number; name: string }[]
  pieces: {
    id: number
    name: string
    // Who brings the piece now, and which band when one does.
    provided_by: string | null
    band: number | null
    actions: string[]
    wanted: {
      id: number
      state: string
      deadline: string
      plan_b: PlanBFacts | null
    } | null
  }[]
}

export interface ReplyFacts {
  id: number
  piece: string | null
  specs: string | null
  price: string | null
  vouched: boolean
}

export interface RepliesFacts {
  replies: ReplyFacts[]
  actions: string[]
  // The reply chosen whose deal is not closed, if there is one. Replies read
  // and kept on the device before the API said it have neither field.
  chosen?: number | null
  // The replies whose author said they cannot bring the piece.
  declined?: number[]
}

export interface ReplyRowShown {
  id: number
  title: string
  datum: string
  href: string
  // Whether it is the chosen one: it carries the label «Elegida».
  chosen: boolean
}

// The wanted of whoever organizes, already written for the screen.
export interface WantedShown {
  title: string
  expired: boolean
  // «Hasta el sábado 12 de diciembre.» or «El plazo acabó el sábado 12 de
  // diciembre.»
  deadline: string
  // «Plan B: la pone Band A.» or «Entra el plan B: la pone Band A.», nothing
  // in a wanted from before it was asked.
  planB: string | null
  // Once the plan B comes in, what whoever organizes sends the lineup by hand.
  message: MessageToSend | null
  replies: ReplyRowShown[]
  // «2 respuestas», or «Respuestas» when there are none.
  repliesTitle: string
  // The public page of the wanted, to share.
  publicPath: string
  // Whether whoever organizes may close it, and where to confirm it.
  canClose: boolean
  closeHref: string
  // Whether whoever organizes may change its deadline or its plan B, and where.
  canEdit: boolean
  editHref: string
  // Whether another may be published, and where.
  canPublishAgain: boolean
  publishAgainHref: string
  back: { href: string; name: string }
}

function lowerFirst(written: string): string {
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

// «sábado 12 de diciembre»: the day of an instant at the venue.
export function deadlineDay(deadline: string): string {
  return lowerFirst(
    formatDayOfWeek(dayOf(dayInVenue(new Date(deadline))), defaultLocale),
  )
}

export function repliesTitle(count: number): string {
  const t = texts.gigSheet.wanted
  if (count === 0) return t.repliesTitle
  return pluralCategory(count, defaultLocale) === 'one'
    ? t.repliesOne
    : t.repliesMany(count)
}

function priceShown(price: string | null): string {
  if (price === null) return ''
  return formatPrice(price, defaultLocale)
}

function planBSentence(
  planB: PlanBFacts | null,
  expired: boolean,
  bandName: (id: number | null) => string,
): string | null {
  if (planB === null) return null
  const plan = planBShown(planB, bandName)
  if (expired) return texts.gigSheet.pieces.planBEnters(plan)
  return texts.gigSheet.wanted.planB(plan)
}

type PieceFacts = WantedSheetFacts['pieces'][number]

// Whether the plan B is still what happens with the piece: it is not once
// somebody else brings it.
function planBStands(piece: PieceFacts, planB: PlanBFacts): boolean {
  if (piece.provided_by === null) return true
  return piece.provided_by === planB.provided_by && piece.band === planB.band
}

function messageOf(
  sheet: WantedSheetFacts,
  piece: string,
  origin: string,
): MessageToSend {
  return planBMessageOf({
    day: lowerFirst(formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale)),
    venue: sheet.venue,
    piece,
    link: `${origin}/hojas/${sheet.link}`,
  })
}

function pathOfPiece(sheet: WantedSheetFacts, piece: number): string {
  return `/hojas/${sheet.link}/piezas/${String(piece)}`
}

// `null` when the sheet has no such wanted among the ones it asks for. The
// origin is the one of the page, for the link that is sent.
export function wantedShown(
  sheet: WantedSheetFacts,
  wanted: number,
  read: RepliesFacts,
  now: Date,
  origin: string,
): WantedShown | null {
  const piece = sheet.pieces.find(({ wanted: asked }) => asked?.id === wanted)
  if (piece === undefined) return null
  const asked = piece.wanted
  // A closed one is not drawn: its replies went with it.
  if (asked === null || asked.state === 'closed') return null
  const t = texts.gigSheet.wanted
  const expired = asked.state === 'expired'
  const day = deadlineDay(asked.deadline)
  const bandName = (id: number | null) => bandNameOf(sheet.bands, id)
  const rows = read.replies.map((reply): ReplyRowShown => ({
    id: reply.id,
    title: reply.piece ?? piece.name,
    datum: t.datum(priceShown(reply.price), reply.vouched),
    href: `/hojas/${sheet.link}/se-busca/${String(wanted)}/respuestas/${String(reply.id)}`,
    chosen: (read.chosen ?? null) === reply.id,
  }))
  const ofPiece = pathOfPiece(sheet, piece.id)
  const message = () => {
    if (!expired || asked.plan_b === null) return null
    // A band of the lineup reads this page too, with the link of the sheet: the
    // message is for whoever organizes, who is the one that edits the sheet.
    if (!sheet.actions.includes('edit_gig_sheet')) return null
    // An expired wanted stays expired for ever: its message is only for while
    // the gig is still to come.
    if (isOverInVenue(sheet.gig_date, now)) return null
    if (!planBStands(piece, asked.plan_b)) return null
    return messageOf(sheet, piece.name, origin)
  }
  return {
    title: piece.name,
    expired,
    deadline: expired ? t.over(day) : t.until(day),
    planB: planBSentence(asked.plan_b, expired, bandName),
    message: message(),
    replies: rows,
    repliesTitle: repliesTitle(rows.length),
    publicPath: `/se-busca/${String(wanted)}`,
    canClose: read.actions.includes('close_wanted'),
    closeHref: `${ofPiece}/cerrar-se-busca`,
    canEdit: read.actions.includes('edit_wanted_deadline'),
    editHref: `/hojas/${sheet.link}/se-busca/${String(wanted)}/cambiar`,
    canPublishAgain: expired && piece.actions.includes('publish_wanted'),
    publishAgainHref: `${ofPiece}/se-busca`,
    back: {
      href: `/hojas/${sheet.link}`,
      name: sheet.venue ?? texts.gigSheet.open.title,
    },
  }
}

// Where the reply stands, as the screen of a reply draws it: the states of
// contract-photo/reply-detail/reply-detail.md that come from the API.
export type ReplyStanding =
  'open' | 'chosen' | 'expired' | 'declined' | 'open-other-chosen'

// What the screen of a reply shows, from the reply and its wanted.
export interface ReplyShown {
  title: string
  price: string
  specs: string | null
  vouched: boolean
  expired: boolean
  standing: ReplyStanding
  // Whether whoever organizes may choose it now: only while the sheet says
  // whom to call, which the deal gives.
  canChoose: boolean
  // Whether whoever looks may withdraw its choice.
  canWithdraw: boolean
  // Whom whoever rents it will see to call, from the sheet: «Ana, 611 111
  // 111».
  whoToCall: string
  // The piece that is asked for, as it is written after «su».
  piece: string
  withdrawHref: string
  back: { href: string; name: string }
}

function standingOf(
  state: string,
  reply: number,
  read: RepliesFacts,
): ReplyStanding {
  const declined = read.declined ?? []
  const chosen = read.chosen ?? null
  if (declined.includes(reply)) return 'declined'
  if (state === 'expired') return 'expired'
  if (chosen === reply) return 'chosen'
  if (chosen !== null) return 'open-other-chosen'
  return 'open'
}

function hasWhomToCall(sheet: WantedSheetFacts): boolean {
  return Boolean(sheet.contact_name) && Boolean(sheet.contact_phone)
}

function whoToCallOf(sheet: WantedSheetFacts): string {
  return `${sheet.contact_name ?? ''}, ${sheet.contact_phone ?? ''}`
}

// `null` when the wanted has no such reply.
export function replyShown(
  sheet: WantedSheetFacts,
  wanted: number,
  reply: number,
  read: RepliesFacts,
): ReplyShown | null {
  const piece = sheet.pieces.find(({ wanted: asked }) => asked?.id === wanted)
  const found = read.replies.find(({ id }) => id === reply)
  if (piece === undefined || found === undefined) return null
  const asked = piece.wanted
  if (asked === null) return null
  const standing = standingOf(asked.state, reply, read)
  const choosable = standing === 'open' || standing === 'open-other-chosen'
  const ofReply = `/hojas/${sheet.link}/se-busca/${String(wanted)}/respuestas/${String(reply)}`
  return {
    title: found.piece ?? piece.name,
    price: priceShown(found.price),
    specs: found.specs,
    vouched: found.vouched,
    expired: asked.state === 'expired',
    standing,
    canChoose:
      choosable &&
      hasWhomToCall(sheet) &&
      read.actions.includes('choose_reply'),
    canWithdraw:
      standing === 'chosen' && read.actions.includes('withdraw_choice'),
    whoToCall: whoToCallOf(sheet),
    piece: piece.name.toLocaleLowerCase(defaultLocale),
    withdrawHref: `${ofReply}/retirar`,
    back: {
      href: `/hojas/${sheet.link}/se-busca/${String(wanted)}`,
      name: piece.name,
    },
  }
}

// What of the wanted is sent by hand, if there is something.
export function messageToSendOf(
  wanted: WantedShown | null,
): MessageToSend | null {
  if (wanted === null) return null
  return wanted.message
}

// How many replies a wanted has: none while they are not read.
export function replyCountOf(read: RepliesFacts | undefined): number {
  if (read === undefined) return 0
  return read.replies.length
}

// The title of the screen of a reply while it is not read: the sheet's.
export function replyTitleOf(shown: ReplyShown | null): string {
  if (shown === null) return texts.gigSheet.open.title
  return shown.title
}

// Where the screen of a reply goes back to: its wanted, which the piece names
// once the reply is read, whether the session came or not, and the sheet until
// then.
export function replyBackOf(
  shown: ReplyShown | null,
  ofWanted: string,
): { href: string; name: string } {
  if (shown !== null) return shown.back
  return { href: ofWanted, name: texts.gigSheet.open.title }
}

// The reply once it is read. Whoever can choose it also needs the address they
// are signed in with, which choosing registers the deal with.
export interface ReplyRead extends ReplyShown {
  // The sentence that says in whose name choosing accepts the deal; `null`
  // when the reply cannot be chosen.
  youAccept: string | null
}

export function replyReadOf(
  shown: ReplyShown | null,
  email: string | undefined,
): ReplyRead | null {
  if (shown === null) return null
  if (!shown.canChoose) return { ...shown, youAccept: null }
  if (email === undefined) return null
  return {
    ...shown,
    youAccept: texts.gigSheet.replyDetail.youAccept(shown.price, email),
  }
}

// What the screens of a reply have read of the sheet and of its replies.
interface ReplyReads {
  sheet: unknown
  replies: unknown
  sheetFailed: boolean
  repliesFailed: boolean
}

// Why the reply cannot be shown yet: it is still read, or it did not arrive.
export function replyUnavailableOf(
  shown: ReplyShown | null,
  reads: ReplyReads,
): 'loading' | 'failed' | null {
  if (shown !== null) return null
  if (reads.sheetFailed || reads.repliesFailed) return 'failed'
  // Both were read and the wanted has no such reply.
  if (reads.sheet !== undefined && reads.replies !== undefined) return 'failed'
  return 'loading'
}

// The same, for the reply that is chosen: whoever can choose it also waits for
// the session, whose address it writes. A reply that cannot be chosen is read
// without a session.
export function replyDetailUnavailableOf(
  shown: ReplyShown | null,
  reads: ReplyReads & { email: string | undefined; sessionFailed: boolean },
): 'loading' | 'failed' | null {
  if (shown === null) return replyUnavailableOf(shown, reads)
  if (!shown.canChoose || reads.email !== undefined) return null
  if (reads.sessionFailed) return 'failed'
  return 'loading'
}
