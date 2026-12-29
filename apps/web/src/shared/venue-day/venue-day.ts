// Every gig is in the clock of its venue, and for now that is Madrid's, as in
// the API: what the device's clock says never decides a day.
const VENUE_TIME_ZONE = 'Europe/Madrid'

// The parts of an instant on the venue's clock.
export function partsInVenue(instant: Date): Record<string, number> {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: VENUE_TIME_ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(instant)
  return Object.fromEntries(
    parts.map((part) => [part.type, Number(part.value)]),
  )
}

// The day of an instant at the venue, as `2030-01-01`.
export function dayInVenue(instant: Date): string {
  const parts = partsInVenue(instant)
  const month = String(parts.month).padStart(2, '0')
  const day = String(parts.day).padStart(2, '0')
  return `${String(parts.year)}-${month}-${day}`
}

// Whether a day at the venue, `2030-01-01`, is over there: ISO days compare as
// text.
export function isOverInVenue(day: string, now: Date): boolean {
  return dayInVenue(now) > day
}
