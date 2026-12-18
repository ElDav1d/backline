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
