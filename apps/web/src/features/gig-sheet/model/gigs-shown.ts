import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayOfWeek } from '@/shared/texts/format'
import { dayOf } from './gig-sheet-form'

// What a gig of the list says of itself, as the API gives it.
interface GigListed {
  link: string
  gig_date: string
  venue: string | null
  city: string | null
  pieces: number
  resolved: number
  // Whose outcome is yet to mark, once the gig is over, and of which deal.
  to_mark: { name: string; deal: number } | null
}

interface GigList {
  upcoming: readonly GigListed[]
  past: readonly GigListed[]
}

// The label of a gig that is still to come: nothing missing, or something is.
// One that is over says it has an outcome left to mark.
export interface GigLabelShown {
  kind: 'solved' | 'missing' | 'unmarked'
  word: string
}

// A row of the list, already written for the screen.
export interface GigRowShown {
  link: string
  href: string
  // The city; without it, the venue, which then is not repeated under it.
  title: string
  titleVoice: 'city' | 'subheading'
  day: string
  // `null` when the venue is the title, or when it was not written.
  venue: string | null
  datum: string
  // Only the gigs to come say whether something is missing.
  label: GigLabelShown | null
}

export interface GigsShown {
  upcoming: GigRowShown[]
  past: GigRowShown[]
  // Whoever organizes has none.
  none: boolean
}

function titleOf(gig: GigListed): string {
  if (gig.city !== null) return gig.city
  return gig.venue ?? texts.gigSheet.open.title
}

function titleVoiceOf(gig: GigListed): GigRowShown['titleVoice'] {
  if (gig.city === null) return 'subheading'
  return 'city'
}

function venueOf(gig: GigListed): string | null {
  if (gig.city === null) return null
  return gig.venue
}

// The row goes to the deal while an outcome is left to mark, and to the gig
// sheet when none is.
function hrefOf(gig: GigListed): string {
  if (gig.to_mark !== null) return `/tratos/${String(gig.to_mark.deal)}`
  return `/hojas/${gig.link}`
}

function datumOf(gig: GigListed): string {
  if (gig.to_mark !== null) return texts.gigs.didFulfil(gig.to_mark.name)
  if (gig.pieces === 0) return texts.gigs.noPieces
  return texts.gigs.resolved(gig.resolved, gig.pieces)
}

// The label of a gig that is over is none: what is missing no longer matters.
// Unless something is left to mark.
function labelOf(gig: GigListed, withLabel: boolean): GigLabelShown | null {
  if (gig.to_mark !== null)
    return { kind: 'unmarked', word: texts.gigs.unmarked }
  if (!withLabel || gig.pieces === 0) return null
  const missing = gig.pieces - gig.resolved
  if (missing === 0) return { kind: 'solved', word: texts.gigs.allSolved }
  return { kind: 'missing', word: texts.gigs.missing(missing) }
}

function rowOf(gig: GigListed, withLabel: boolean): GigRowShown {
  return {
    link: gig.link,
    href: hrefOf(gig),
    title: titleOf(gig),
    titleVoice: titleVoiceOf(gig),
    day: formatDayOfWeek(dayOf(gig.gig_date), defaultLocale),
    venue: venueOf(gig),
    datum: datumOf(gig),
    label: labelOf(gig, withLabel),
  }
}

// What the list of gigs shows: the ones to come, which say if something is
// missing, and the ones that are over, which do not.
export function gigsShownOf(list: GigList): GigsShown {
  return {
    upcoming: list.upcoming.map((gig) => rowOf(gig, true)),
    past: list.past.map((gig) => rowOf(gig, false)),
    none: list.upcoming.length + list.past.length === 0,
  }
}

// The list is not read without signal: a read that does not arrive says so.
// Whoever has to identify themselves is not told it failed: they are sent away.
export function gigsFailedOf(
  read: { data: unknown },
  withoutSignal: boolean,
  mustIdentify: boolean,
): boolean {
  return read.data === undefined && withoutSignal && !mustIdentify
}

// The list is still on its way, and the first read may take a minute.
export function gigsLoadingOf(
  read: { isPending: boolean },
  withoutSignal: boolean,
): boolean {
  return read.isPending && !withoutSignal
}
