import { texts } from '@/shared/texts/es'

// What the product does not tell by itself, written for whoever organizes to
// send it by hand.
export interface MessageToSend {
  // Whom it is for: «Mensaje para las bandas del cartel».
  title: string
  // What to do with it.
  how: string
  // Exactly what is sent, with its link inside.
  text: string
}

interface PlanBFacts {
  // «sábado 19 de diciembre»
  day: string
  venue: string | null
  // As the gig sheet writes it: «Pantalla de bajo».
  piece: string
  // The link of the gig sheet, absolute.
  link: string
}

// The plan B comes in, for the bands of the lineup. It does not say who brings
// the piece: what is sent cannot be corrected, and the gig sheet can. Nor does
// it copy the plan B, a free text where somebody may have written a phone.
export function planBMessageOf(facts: PlanBFacts): MessageToSend {
  const t = texts.message
  const { day, venue, piece, link } = facts
  return {
    title: t.planB.title,
    how: t.planB.how,
    text: t.planB.text(t.gig(day, venue), piece, link),
  }
}
