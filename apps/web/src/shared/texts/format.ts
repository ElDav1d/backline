import type { Locale } from './locale'

// Dates, times and plurals come from the browser's own `Intl`, and always
// receive the language: no component decides it.

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date)
}

export function formatTime(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(date)
}

// The plural category of a count ('one', 'other'…). Each language's text
// file says which forms it has.
export function pluralCategory(
  count: number,
  locale: Locale,
): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count)
}

// «12 de diciembre»: the day and the month, without the year.
export function formatDayAndMonth(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  }).format(date)
}

// «Sábado 19 de diciembre»: the day of the week and the day, in the language.
export function formatDayOfWeek(date: Date, locale: Locale): string {
  // Spanish puts a comma after the day of the week, and the photo does not.
  const written = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
    .format(date)
    .replace(',', '')
  return written.charAt(0).toLocaleUpperCase(locale) + written.slice(1)
}

// «40 €» or «30,50 €»: a price in euros, as the API gives it, with its cents
// only when it has them.
export function formatPrice(amount: string, locale: Locale): string {
  const value = Number(amount)
  const whole = Number.isInteger(value)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)
}

// «sábado 19»: the day of the week and the day, without the month.
export function formatWeekdayAndDay(date: Date, locale: Locale): string {
  // Spanish puts a comma after the day of the week, and the photo does not.
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric' })
    .format(date)
    .replace(',', '')
}
