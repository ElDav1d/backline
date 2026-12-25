import {
  formatDayOfWeek,
  formatTime,
  formatWeekdayAndDay,
} from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'

// How the days and the times of a deal are read, at the venue.

// Every gig is in the clock of its venue, and for now that is Madrid's, as in
// the API.
const VENUE_TIME_ZONE = 'Europe/Madrid'

// The day, `2026-12-17`, and the time, `21:05:00`, an instant falls on at the
// venue.
export function atTheVenue(instant: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: VENUE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(instant))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((each) => each.type === type)?.value
  return {
    date: `${String(part('year'))}-${String(part('month'))}-${String(part('day'))}`,
    time: `${String(part('hour'))}:${String(part('minute'))}:00`,
  }
}

export function dayOf(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

// «jueves 17 de diciembre»: a day at the venue, `2026-12-17`, as it goes
// inside a sentence.
export function dateInSentence(date: string | null): string {
  if (date === null) return ''
  const written = formatDayOfWeek(dayOf(date), defaultLocale)
  return written.charAt(0).toLocaleLowerCase(defaultLocale) + written.slice(1)
}

// «jueves 17 de diciembre»: the day an instant falls on at the venue, as it
// goes inside a sentence.
export function dayInSentence(instant: string | null): string {
  if (instant === null) return ''
  return dateInSentence(atTheVenue(instant).date)
}

// «martes 15»: the second day of a sentence leaves out the month it shares
// with the first one.
export function secondDayOf(date: string, first: string): string {
  if (date.slice(0, 7) !== first.slice(0, 7)) return dateInSentence(date)
  return formatWeekdayAndDay(dayOf(date), defaultLocale)
}

// «17:00», «0:30»: a time at the venue, `17:00:00`, as it is read.
export function timeShown(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  return formatTime(
    new Date(2000, 0, 1, hours ?? 0, minutes ?? 0),
    defaultLocale,
  )
}

// Whether the time, `01:30:00`, is one o'clock: it is said «a la 1:30»
// (question 261 of the plan).
export function isOneOClock(time: string): boolean {
  return Number(time.split(':')[0]) === 1
}
