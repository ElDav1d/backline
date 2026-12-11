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
