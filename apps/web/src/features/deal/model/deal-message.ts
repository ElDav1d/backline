import {
  planBMessageOf,
  type MessageToSend,
} from '@/shared/share/message-to-send'
import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import type { DealTerms } from './deal-shown'
import { dateInSentence } from './venue-time'

// What the gig sheet says now of its pieces.
export interface SheetFacts {
  bands: { id: number; name: string }[]
  pieces: {
    id: number
    provided_by: string | null
    band: number | null
    wanted: { deal_closed: boolean } | null
  }[]
}

// What the deal says of its piece and of its plan B.
interface PlanBOfDeal {
  piece_id: number | null
  plan_b: { band: string | null; venue: boolean } | null
}

// Whether the plan B is still what happens with the piece, as the gig sheet
// says it. It is not once another deal was closed, or once somebody else brings
// the piece. While the sheet is not read, nobody knows.
export function planBStands(
  deal: PlanBOfDeal,
  sheet: SheetFacts | undefined,
): boolean {
  if (sheet === undefined) return false
  const piece = sheet.pieces.find(({ id }) => id === deal.piece_id)
  if (piece === undefined || piece.wanted?.deal_closed === true) return false
  if (piece.provided_by === null) return true
  if (deal.plan_b === null) return false
  if (piece.provided_by === 'venue') return deal.plan_b.venue
  const band = sheet.bands.find(({ id }) => id === piece.band)
  return band !== undefined && band.name === deal.plan_b.band
}

// What the messages of the page of the deal are written from.
export interface MessageFacts {
  id: number
  reconfirm_until: string | null
  // The times that changed since they were reconfirmed.
  changed_times: string[]
  supplier_name: string | null
  terms: DealTerms
}

// Once the deal was cancelled, for the bands of the lineup.
export function cancelledMessageOf(
  deal: MessageFacts,
  gigSheetLink: string,
  origin: string,
): MessageToSend {
  return planBMessageOf({
    day: dateInSentence(deal.terms.gig_date),
    venue: deal.terms.venue,
    piece: deal.terms.piece,
    link: `${origin}/hojas/${gigSheetLink}`,
  })
}

// While the deal is to be reconfirmed, for whoever rents the piece: until when,
// or, if one or both times they had reconfirmed changed, that they did. Its link is the one
// of the deal without the token of the email, which lets anybody in.
export function reconfirmMessageOf(
  deal: MessageFacts,
  origin: string,
): MessageToSend {
  const t = texts.message.reconfirm
  const gig = texts.message.gig(
    dateInSentence(deal.terms.gig_date),
    deal.terms.venue,
  )
  const piece = deal.terms.piece.toLocaleLowerCase(defaultLocale)
  const link = `${origin}/tratos/${String(deal.id)}`
  const text = () => {
    if (deal.changed_times.length > 1) {
      return t.bothTimesChanged(piece, gig, link)
    }
    if (deal.changed_times.length === 1) return t.timeChanged(piece, gig, link)
    return t.text(piece, gig, dateInSentence(deal.reconfirm_until), link)
  }
  return {
    title: t.title(deal.supplier_name ?? ''),
    how: t.how,
    text: text(),
  }
}
