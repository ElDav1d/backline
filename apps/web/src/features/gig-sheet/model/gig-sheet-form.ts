import { isSpanishPhone } from '@/shared/texts/contact'

// What is written in the form of a new gig sheet. The day is `2030-02-01` and
// the times `21:30`, as the fields of the system give them.
export interface GigSheetForm {
  gigDate: string
  venue: string
  city: string
  address: string
  contactName: string
  contactPhone: string
  soundcheckTime: string
  gigTime: string
  endTime: string
  bands: string[]
}

// A gig sheet arrives with two bands: the one that organizes and, usually,
// one from outside.
export function emptyForm(): GigSheetForm {
  return {
    gigDate: '',
    venue: '',
    city: '',
    address: '',
    contactName: '',
    contactPhone: '',
    soundcheckTime: '',
    gigTime: '',
    endTime: '',
    bands: ['', ''],
  }
}

export interface FormProblems {
  gigDate: boolean
  venue: boolean
  city: boolean
  // Written and not a Spanish number: it may be left empty.
  contactPhone: boolean
  // The first band is the one that is required.
  firstBand: boolean
}

function isWrongPhone(written: string): boolean {
  return written.trim() !== '' && !isSpanishPhone(written)
}

// Only the day, the venue, the city and the first band are required.
export function problemsOf(form: GigSheetForm): FormProblems {
  return {
    gigDate: form.gigDate.trim() === '',
    venue: form.venue.trim() === '',
    city: form.city.trim() === '',
    contactPhone: isWrongPhone(form.contactPhone),
    firstBand: (form.bands[0] ?? '').trim() === '',
  }
}

export function hasProblems(problems: FormProblems): boolean {
  return (
    problems.gigDate ||
    problems.venue ||
    problems.city ||
    problems.contactPhone ||
    problems.firstBand
  )
}

// The day written as `2030-02-01`, as the day of that date in the local clock,
// so that no time zone moves it to the day before or after.
export function dayOf(written: string): Date {
  const [year, month, day] = written.split('-').map(Number)
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

// A time as the API gives it, `21:30:00`, written `21:30`.
export function hourAndMinute(time: string): string {
  return time.slice(0, 5)
}

// The bands, with the one at `position` called `name`.
export function renamed(
  bands: string[],
  position: number,
  name: string,
): string[] {
  return bands.map((band, at) => {
    if (at === position) return name
    return band
  })
}
