import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth, formatDayOfWeek } from '@/shared/texts/format'
import { dayInVenue } from '@/shared/venue-day/venue-day'
import { bandNameOf } from './bands'
import { dayOf } from './gig-sheet-form'
import {
  admitsReplies,
  countUncovered,
  statusOf,
  type PieceStatus,
} from './pieces'
import { planBShown } from './plan-b'

export interface PieceShown {
  id: number
  name: string
  // Who provides it, already written for the screen.
  datum: string
  status: PieceStatus
  // A wanted whose deadline is near.
  tense: boolean
  href: string
}

// What the sheet shows, already written for the screen.
export interface GigSheetShown {
  venue: string
  day: string
  // What is missing, counted. A sheet without pieces says its own sentence
  // instead, and does not show this one.
  sentence: string
  uncovered: PieceShown[]
  solved: PieceShown[]
  // Where to add a piece, or `null` when the person cannot.
  addHref: string | null
  // The day of the gig, and what each band loads.
  dayHref: string
  loadListHref: string
  // Where a band says what fits it: first, who it is, if nobody said it yet.
  chooseHref: string
  // Where to copy the sheet for another night, or `null` when the person
  // cannot.
  copyHref: string | null
}

type PlanB = Parameters<typeof planBShown>[0]

interface SheetOfTheGig {
  link: string
  gig_date: string
  venue: string | null
  bands: readonly { id: number; name: string }[]
  actions: readonly string[]
  pieces: readonly {
    id: number
    name: string
    provided_by: 'band' | 'venue' | null
    band: number | null
    decisions: readonly { band: number; decision: string }[]
    wanted: {
      state: string
      replied: boolean
      tense: boolean
      deal_closed: boolean
      deadline: string
      plan_b: PlanB
    } | null
  }[]
}

// Whether what is asked of a piece is still missing.
function isUncovered({ status }: PieceShown): boolean {
  return countUncovered([status]) === 1
}

// What the sheet shows of itself: its pieces, what is missing and where each
// thing leads.
export function gigSheetShownOf(sheet: SheetOfTheGig): GigSheetShown {
  const t = texts.gigSheet.pieces
  const bandName = (id: number | null) => bandNameOf(sheet.bands, id)
  const pieces = sheet.pieces.map((piece): PieceShown => {
    const bringsOwn = piece.decisions.find(
      ({ decision }) => decision === 'brings_own',
    )
    const asked = admitsReplies(piece.wanted?.state)
    const rented = piece.wanted?.deal_closed === true
    // Once the deadline passed with no deal, the plan B enters. A piece that
    // somebody provides is covered before it matters.
    const planBEnters = piece.wanted?.state === 'expired'
    const status = statusOf({
      provided: piece.provided_by !== null,
      someoneBringsOwn: bringsOwn !== undefined,
      asked,
      unanswered: planBEnters && piece.wanted?.replied === false,
      rented,
    })
    const datum = () => {
      if (piece.provided_by === 'venue') return t.providedByVenue
      if (piece.provided_by === 'band')
        return t.providedBy(bandName(piece.band))
      // The sheet does not say who brings it: the deal does.
      if (rented) return t.rented
      if (asked && piece.wanted !== null) {
        const day = dayOf(dayInVenue(new Date(piece.wanted.deadline)))
        return t.until(formatDayAndMonth(day, defaultLocale))
      }
      if (planBEnters && piece.wanted !== null) {
        return t.planBEnters(planBShown(piece.wanted.plan_b, bandName))
      }
      if (bringsOwn === undefined) return t.nobodyYet
      return t.bringsOwn(bandName(bringsOwn.band))
    }
    return {
      id: piece.id,
      name: piece.name,
      datum: datum(),
      status,
      tense: piece.wanted !== null && piece.wanted.tense,
      href: `/hojas/${sheet.link}/piezas/${String(piece.id)}`,
    }
  })
  const missing = countUncovered(pieces.map(({ status }) => status))
  const sentence = () => {
    if (missing === 0) return t.allSolved
    return t.missing(missing, pieces.length)
  }
  const addHref = () => {
    if (!sheet.actions.includes('edit_piece')) return null
    return `/hojas/${sheet.link}/piezas/nueva`
  }
  const copyHref = () => {
    if (!sheet.actions.includes('copy_gig_sheet')) return null
    return `/hojas/${sheet.link}/copiar`
  }
  return {
    venue: sheet.venue ?? texts.gigSheet.open.title,
    day: formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale),
    sentence: sentence(),
    uncovered: pieces.filter(isUncovered),
    solved: pieces.filter((piece) => !isUncovered(piece)),
    dayHref: `/hojas/${sheet.link}/dia`,
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    chooseHref: `/hojas/${sheet.link}/nos-vale`,
    addHref: addHref(),
    copyHref: copyHref(),
  }
}
