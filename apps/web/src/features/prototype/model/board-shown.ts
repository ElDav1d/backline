import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth, formatDayOfWeek } from '@/shared/texts/format'
import { wantedPathOf } from './paths'

// PROTOTYPE (#563). A wanted of the public list, as the API gives it, and as a
// row says it.
interface WantedListed {
  id: number
  piece: string
  gig_date: string
  venue?: string | null
  city?: string | null
  deadline: string
}

export interface BoardRowShown {
  id: number
  href: string
  piece: string
  // «Valencia · viernes 22 de enero»
  where: string
  venue: string | null
  // «Hasta el 17 de enero»
  until: string
}

function cityOf(wanted: WantedListed): string {
  return wanted.city ?? texts.prototype.board.noCity
}

function rowOf(wanted: WantedListed): BoardRowShown {
  const t = texts.prototype.board
  // The day of the gig is a day at the venue, not an instant.
  const day = formatDayOfWeek(
    new Date(`${wanted.gig_date}T12:00:00`),
    defaultLocale,
  )
  return {
    id: wanted.id,
    href: wantedPathOf(wanted.id),
    piece: wanted.piece,
    where: t.where(cityOf(wanted), day),
    venue: wanted.venue ?? null,
    until: t.until(formatDayAndMonth(new Date(wanted.deadline), defaultLocale)),
  }
}

export interface BoardShown {
  rows: BoardRowShown[]
  // «3 «se busca» abiertos», or what to do when there is none.
  summary: string
  none: boolean
}

export function boardShownOf(
  list: { wanted: readonly WantedListed[] } | undefined,
  searching: boolean,
): BoardShown | null {
  const t = texts.prototype.board
  if (list === undefined) return null
  const rows = list.wanted.map(rowOf)
  const emptyText = () => {
    if (searching) return t.emptySearch
    return t.empty
  }
  if (rows.length === 0) return { rows, summary: emptyText(), none: true }
  return { rows, summary: t.found(rows.length), none: false }
}

export function isSearching(city: string, piece: string): boolean {
  return city !== '' || piece !== ''
}

interface Read {
  isPending: boolean
  isError: boolean
}

export function boardLoadingOf(read: Read): boolean {
  return read.isPending
}

export function boardFailedOf(read: Read): string | undefined {
  if (!read.isError) return undefined
  return texts.prototype.board.failed
}

// What is wanted in the zone of whoever rents, on their panel.
export function zoneShownOf(
  list: { wanted: readonly WantedListed[] } | undefined,
): BoardShown | null {
  const t = texts.prototype.panel.supplier.zone
  if (list === undefined) return null
  const rows = list.wanted.map(rowOf)
  if (rows.length === 0) return { rows, summary: t.empty, none: true }
  return {
    rows,
    summary: texts.prototype.board.found(rows.length),
    none: false,
  }
}

export function zoneTitleOf(zone: string | null): string {
  return texts.prototype.panel.supplier.zone.title(zone ?? '')
}
