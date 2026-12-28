import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { planBOf, type DealFacts } from './deal-page'

// Who is told, what happens and that it is kept, for whoever cancels.
// `null` until the deal is read, and when it can no longer be cancelled.
export function cancelConsequenceOf(
  deal: DealFacts | undefined,
): string | null {
  if (deal === undefined || cannotBeCancelled(deal)) return null
  const t = texts.deal.cancel
  if (deal.gig_sheet_link !== null) {
    return t.consequenceOrganizer(deal.supplier_name ?? '', planBOf(deal))
  }
  return t.consequenceSupplier(
    deal.terms.organizer_name ?? texts.deal.page.organizerUnnamed,
    deal.terms.piece.toLocaleLowerCase(defaultLocale),
  )
}

// Whether there is nothing to cancel any more: it was cancelled just now, or
// before. The page of the deal says it.
export function cannotBeCancelled(deal: DealFacts | undefined): boolean {
  if (deal === undefined) return false
  return !deal.actions.includes('cancel_deal')
}

// The name of the deal, which the way back says: its piece.
export function dealNameOf(deal: DealFacts | undefined): string {
  if (deal === undefined) return texts.deal.page.title
  return deal.terms.piece
}
