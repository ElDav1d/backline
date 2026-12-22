import { texts } from '@/shared/texts/es'
import { formatDayOfWeek } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'

// What the page of replying says of the wanted, from what the API answered to
// whoever has no session.
export interface RepliedWanted {
  id: number
  piece: string
  specs?: string | null
  // The day of the gig, `2030-02-01`, at the venue.
  gig_date: string
  venue?: string | null
  city?: string | null
}

export interface ReplyWantedShown {
  // «Se busca Pantalla de bajo», where the way back leads from.
  back: string
  backHref: string
  // «Para el sábado 19 de diciembre, en La sala, Vitoria-Gasteiz. Piden:
  // 4×10, a 8 Ω.»
  whatFor: string
}

function dayOf(written: string): Date {
  const [year, month, day] = written.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

export function replyWantedShown(wanted: RepliedWanted): ReplyWantedShown {
  const day = formatDayOfWeek(dayOf(wanted.gig_date), defaultLocale)
  const where = [wanted.venue, wanted.city]
    .filter((part) => part != null && part !== '')
    .join(', ')
  const placeShown = () => {
    if (where === '') return null
    return where
  }
  return {
    back: texts.wantedPublic.title(wanted.piece),
    backHref: `/se-busca/${String(wanted.id)}`,
    whatFor: texts.reply.whatFor(
      day.charAt(0).toLocaleLowerCase(defaultLocale) + day.slice(1),
      placeShown(),
      wanted.specs ?? null,
    ),
  }
}
