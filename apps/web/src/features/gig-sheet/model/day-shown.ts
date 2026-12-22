import { texts } from '@/shared/texts/es'
import { mapLink, phoneInGroups, phoneLink } from '@/shared/texts/contact'
import { hourAndMinute } from './gig-sheet-form'
import { loadListOf, type PieceOfTheList } from './load-list'

// What the day shows, already written for the screen.
export interface DayShown {
  // What was carried: one piece per line, or the sentence that says nothing is.
  carry: string[]
  // For when there is no piece to carry; `null` when something is left
  // unsolved and it would not be true.
  nothingToCarry: string | null
  loadListHref: string
  // `null` while the sheet has no time written.
  soundcheck: string | null
  gig: string | null
  address: { text: string; mapHref: string } | null
  // The name and the number, one per line.
  contact: { lines: string[]; callHref: string | null } | null
}

type PieceOfTheDay = PieceOfTheList & { name: string }

interface SheetOfTheDay {
  link: string
  soundcheck_time: string | null
  gig_time: string | null
  address: string | null
  contact_name: string | null
  contact_phone: string | null
  pieces: readonly PieceOfTheDay[]
}

// What is said when there is nothing to carry. Said only when it is true: with
// pieces still uncovered, nothing is said.
function nothingToCarryOf(list: ReturnType<typeof loadListOf>): string | null {
  if (list.uncovered > 0) return null
  return texts.gigSheet.loadList.nothing
}

function soundcheckOf(sheet: SheetOfTheDay): string | null {
  if (sheet.soundcheck_time === null) return null
  return hourAndMinute(sheet.soundcheck_time)
}

function gigOf(sheet: SheetOfTheDay): string | null {
  if (sheet.gig_time === null) return null
  return hourAndMinute(sheet.gig_time)
}

function addressOf(sheet: SheetOfTheDay): DayShown['address'] {
  if (sheet.address === null) return null
  return { text: sheet.address, mapHref: mapLink(sheet.address) }
}

function phoneOf(sheet: SheetOfTheDay): string | null {
  if (sheet.contact_phone === null) return null
  return phoneInGroups(sheet.contact_phone)
}

function callHrefOf(sheet: SheetOfTheDay): string | null {
  if (sheet.contact_phone === null) return null
  return phoneLink(sheet.contact_phone)
}

// Nobody is called without a number to call.
function contactOf(sheet: SheetOfTheDay): DayShown['contact'] {
  const lines = [sheet.contact_name, phoneOf(sheet)].filter(
    (part): part is string => part !== null && part !== '',
  )
  if (lines.length === 0) return null
  return { lines, callHref: callHrefOf(sheet) }
}

// What the day of `band` shows of `sheet`.
export function dayShownOf(sheet: SheetOfTheDay, band: number): DayShown {
  const list = loadListOf(sheet.pieces, band)
  return {
    carry: list.carry.map(({ piece }) => piece.name),
    nothingToCarry: nothingToCarryOf(list),
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    soundcheck: soundcheckOf(sheet),
    gig: gigOf(sheet),
    address: addressOf(sheet),
    contact: contactOf(sheet),
  }
}
