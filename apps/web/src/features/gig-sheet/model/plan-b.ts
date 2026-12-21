import { texts } from '@/shared/texts/es'

// What a wanted says will happen with the piece if there is no deal, as the
// API gives it.
export interface PlanBFacts {
  provided_by: 'band' | 'venue' | null
  band: number | null
  played_with: string | null
}

// «la pone Band A», «la pone la sala» or «se toca con una pantalla prestada».
export function planBShown(
  planB: PlanBFacts | null,
  bandName: (id: number | null) => string,
): string {
  const t = texts.gigSheet.pieces.planB
  if (planB === null) return t.none
  if (planB.provided_by === 'band') return t.providedBy(bandName(planB.band))
  if (planB.provided_by === 'venue') return t.providedByVenue
  return t.playedWith(planB.played_with ?? '')
}
