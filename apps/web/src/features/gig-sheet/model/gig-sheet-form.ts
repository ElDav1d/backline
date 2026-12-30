import { isSpanishPhone } from '@/shared/texts/contact'

// What is written of the night of a gig sheet, new or copied. The day is
// `2030-02-01` and the times `21:30`, as the fields of the system give them.
export interface GigForm {
  gigDate: string
  venue: string
  city: string
  address: string
  contactName: string
  contactPhone: string
  soundcheckTime: string
  gigTime: string
  endTime: string
}

// What is written in the form of a new gig sheet.
export interface GigSheetForm extends GigForm {
  bands: string[]
}

export function emptyGig(): GigForm {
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
  }
}

// A gig sheet arrives with two bands: the one that organizes and, usually,
// one from outside.
export function emptyForm(): GigSheetForm {
  return { ...emptyGig(), bands: ['', ''] }
}

export interface GigProblems {
  gigDate: boolean
  venue: boolean
  city: boolean
  // Written and not a Spanish number: it may be left empty.
  contactPhone: boolean
}

export interface FormProblems extends GigProblems {
  // The first band is the one that is required.
  firstBand: boolean
}

function isWrongPhone(written: string): boolean {
  return written.trim() !== '' && !isSpanishPhone(written)
}

// Of the night, only the day, the venue and the city are required.
export function gigProblemsOf(form: GigForm): GigProblems {
  return {
    gigDate: form.gigDate.trim() === '',
    venue: form.venue.trim() === '',
    city: form.city.trim() === '',
    contactPhone: isWrongPhone(form.contactPhone),
  }
}

export function hasGigProblems(problems: GigProblems): boolean {
  return (
    problems.gigDate || problems.venue || problems.city || problems.contactPhone
  )
}

// A new gig sheet needs its first band too.
export function problemsOf(form: GigSheetForm): FormProblems {
  return {
    ...gigProblemsOf(form),
    firstBand: (form.bands[0] ?? '').trim() === '',
  }
}

export function hasProblems(problems: FormProblems): boolean {
  return hasGigProblems(problems) || problems.firstBand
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
