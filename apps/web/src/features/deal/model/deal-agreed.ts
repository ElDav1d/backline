import { texts } from '@/shared/texts/es'
import { formatWeekdayAndDay } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { dealShown, type DealTerms } from './deal-shown'
import {
  atTheVenue,
  dateInSentence,
  dayOf,
  isOneOClock,
  timeShown,
} from './venue-time'

// What «Todo lo acordado» of the page of the deal is written from.
export interface AgreedFacts {
  organizer_accepted_at: string | null
  supplier_accepted_at: string | null
  delivery_time: string | null
  pickup_time: string | null
  supplier_name: string | null
  terms: DealTerms
}

export interface AgreedShown {
  title: string
  hint: string
  blocks: { title: string; paragraphs: string[] }[]
}

function whereOf(terms: DealTerms): string {
  const parts = [terms.venue, terms.address, terms.city].filter(
    (part) => part != null && part !== '',
  )
  if (parts.length === 0) return ''
  return texts.deal.page.agreed.where(parts.join(', '))
}

// Where and when the piece changes hands, with the two times once they are
// set.
function handOverOf(deal: AgreedFacts): string {
  const t = texts.deal.page.agreed
  const { delivery_time: delivery, pickup_time: pickup } = deal
  if (delivery === null || pickup === null) {
    return `${whereOf(deal.terms)}${t.handOverUntimed}`
  }
  const delivered = t.at(isOneOClock(delivery), timeShown(delivery))
  const pickedUp = t.about(isOneOClock(pickup), timeShown(pickup))
  return `${whereOf(deal.terms)}${t.handOverAt(delivered, pickedUp)}`
}

// «martes 15»: the second day of a sentence leaves out the month it shares
// with the first one.
function secondDayOf(date: string, first: string): string {
  if (date.slice(0, 7) !== first.slice(0, 7)) return dateInSentence(date)
  return formatWeekdayAndDay(dayOf(date), defaultLocale)
}

// «Ana lo aceptó el lunes 14 de diciembre a las 21:05, y Juan el martes 15 a
// las 18:20.» Nothing until both have accepted.
function acceptedOf(deal: AgreedFacts, organizer: string): string[] {
  const { organizer_accepted_at: first, supplier_accepted_at: second } = deal
  if (first === null || second === null) return []
  const t = texts.deal.page.agreed
  const one = atTheVenue(first)
  const other = atTheVenue(second)
  return [
    t.accepted(
      organizer,
      dateInSentence(one.date),
      t.at(isOneOClock(one.time), timeShown(one.time)),
      deal.supplier_name ?? '',
      secondDayOf(other.date, one.date),
      t.at(isOneOClock(other.time), timeShown(other.time)),
    ),
  ]
}

// Who rents, who organizes and, if somebody of the lineup knows whoever
// rents, that too.
function partiesOf(deal: AgreedFacts): string[] {
  const t = texts.deal.page.agreed
  const supplier = deal.supplier_name ?? ''
  const name = deal.terms.organizer_name
  const forTheLineup = () => {
    if (name === null) return t.forTheLineupUnnamed
    return t.forTheLineup(name)
  }
  const sentences = [t.rents(supplier), forTheLineup()]
  if (deal.terms.vouched) sentences.push(t.vouched(supplier))
  return [
    sentences.join(' '),
    ...acceptedOf(deal, name ?? texts.deal.page.organizerUnnamed),
  ]
}

export function agreedOf(deal: AgreedFacts): AgreedShown {
  const t = texts.deal.page.agreed
  const { piece, money, broken } = dealShown(deal.terms)
  return {
    title: t.title,
    hint: t.hint,
    blocks: [
      { title: t.piece, paragraphs: [piece] },
      { title: t.handOver, paragraphs: [handOverOf(deal)] },
      { title: t.money, paragraphs: [money, broken] },
      { title: t.parties, paragraphs: partiesOf(deal) },
    ],
  }
}
