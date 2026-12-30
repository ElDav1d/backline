import { texts } from '@/shared/texts/es'
import { formatDayOfWeek } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { dayOf } from './wanted-page'

// What the board of a city shows, from what the API answered: the wanted of
// the city that anyone may read, the nearest gig first.

export interface BoardWanted {
  id: number
  piece: string
  // The day of the gig, `2030-02-01`, at the venue.
  gig_date: string
  venue?: string | null
  // The instant until which it admits replies.
  deadline: string
}

export interface FoundBoard {
  // What goes in the address of the board, however the city was written.
  key: string
  // Only with some wanted.
  city?: string | null
  wanted: BoardWanted[]
}

export interface BoardRowShown {
  id: number
  piece: string
  // «Sábado 16 de enero, en La sala»
  dayAndVenue: string
  href: string
}

export interface BoardShown {
  city: string
  rows: BoardRowShown[]
}

function dayAndVenue(gigDate: string, venue?: string | null): string {
  const day = formatDayOfWeek(dayOf(gigDate), defaultLocale)
  return venue == null ? day : texts.board.dayAndVenue(day, venue)
}

// A board saved while a wanted admitted replies does not show it once its
// deadline has passed. With none left there is nothing to show, not even the
// city: `null`.
export function boardOf(found: FoundBoard, now: Date): BoardShown | null {
  const open = found.wanted.filter(
    ({ deadline }) => now.getTime() < new Date(deadline).getTime(),
  )
  if (found.city == null || open.length === 0) return null
  return {
    city: found.city,
    rows: open.map((wanted) => ({
      id: wanted.id,
      piece: wanted.piece,
      dayAndVenue: dayAndVenue(wanted.gig_date, wanted.venue),
      href: `/se-busca/${String(wanted.id)}`,
    })),
  }
}
