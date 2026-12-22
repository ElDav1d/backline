import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth, formatTime } from '@/shared/texts/format'
import { isSameDay } from './choices'
import { mapLink, phoneInGroups, phoneLink } from '@/shared/texts/contact'
import { isDayBefore } from './day'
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
  // Of when the data are: up to date, or the last ones kept on the device.
  notice: { kind: 'info' | 'tension'; text: string }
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

// When the data are from, as a person says it: «ayer», «hoy» or the day.
function whenOf(updated: Date, now: Date): string {
  const t = texts.gigSheet.day
  if (isSameDay(updated, now)) return t.today
  if (isDayBefore(updated, now)) return t.yesterday
  return t.on(formatDayAndMonth(updated, defaultLocale))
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

function noticeOf(offline: boolean, updated: Date): DayShown['notice'] {
  const t = texts.gigSheet.day
  const time = formatTime(updated, defaultLocale)
  if (offline) {
    return {
      kind: 'tension',
      text: t.offline(whenOf(updated, new Date()), time),
    }
  }
  return { kind: 'info', text: t.upToDate(time) }
}

// What the day of `band` shows of `sheet`, read at `updatedAt`.
export function dayShownOf(
  sheet: SheetOfTheDay,
  band: number,
  updatedAt: number,
  offline: boolean,
): DayShown {
  const list = loadListOf(sheet.pieces, band)
  return {
    carry: list.carry.map(({ piece }) => piece.name),
    nothingToCarry: nothingToCarryOf(list),
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    soundcheck: soundcheckOf(sheet),
    gig: gigOf(sheet),
    address: addressOf(sheet),
    contact: contactOf(sheet),
    notice: noticeOf(offline, new Date(updatedAt)),
  }
}
