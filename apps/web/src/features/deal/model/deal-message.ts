import {
  planBMessageOf,
  type MessageToSend,
} from '@/shared/share/message-to-send'
import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import type { DealTerms } from './deal-shown'
import { dateInSentence } from './venue-time'

// What the messages of the page of the deal are written from.
export interface MessageFacts {
  id: number
  reconfirm_until: string | null
  supplier_name: string | null
  terms: DealTerms
}

function pieceOf(terms: DealTerms): string {
  return terms.piece.toLocaleLowerCase(defaultLocale)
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
    piece: pieceOf(deal.terms),
    link: `${origin}/hojas/${gigSheetLink}`,
  })
}

// While the deal is to be reconfirmed, for whoever rents the piece: until when,
// or, if a time they had reconfirmed changed, that it did. Its link is the one
// of the deal without the token of the email, which lets anybody in.
export function reconfirmMessageOf(
  deal: MessageFacts,
  timeChanged: boolean,
  origin: string,
): MessageToSend {
  const t = texts.message.reconfirm
  const gig = texts.message.gig(
    dateInSentence(deal.terms.gig_date),
    deal.terms.venue,
  )
  const piece = pieceOf(deal.terms)
  const link = `${origin}/tratos/${String(deal.id)}`
  const text = () => {
    if (timeChanged) return t.timeChanged(piece, gig, link)
    return t.text(piece, gig, dateInSentence(deal.reconfirm_until), link)
  }
  return {
    title: t.title(deal.supplier_name ?? ''),
    how: t.how,
    text: text(),
  }
}
