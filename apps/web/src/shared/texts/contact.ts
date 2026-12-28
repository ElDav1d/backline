// How a phone number and an address are read and opened, wherever they are
// shown: the gig sheet of the day, and the deal. And which phone number the
// forms take.

// 9 digits, with or without the prefix of Spain, apart with spaces or hyphens.
// Without the prefix it does not start with «00» and another digit: that is a
// prefix, with too few digits after it. The same shape the API checks, in
// apps/api/app/domain/phone.py.
const SPANISH =
  /^(?:(?:\+34|0034)[\s-]*|(?!0[\s-]*0[\s-]*[1-9]))\d(?:[\s-]*\d){8}$/

// Whether what is written is a Spanish number. «000 000 000» is one.
export function isSpanishPhone(written: string): boolean {
  return SPANISH.test(written.trim())
}

// «00» followed by something else than another 0.
function startsWithDoubleZero(digits: string): boolean {
  return /^00(?!0)/.test(digits)
}

// The digits of a number, with its country code: a number written without one
// is a Spanish one, and «00» before a country code is «+». No country code
// starts with 0, so «000 000 000», the phone of the example gigs, has none.
// `null` when it has no digits.
function internationalDigits(written: string): string | null {
  const trimmed = written.trim()
  const digits = trimmed.replace(/\D/g, '')
  if (digits === '') return null
  if (trimmed.startsWith('+')) return digits
  if (startsWithDoubleZero(digits)) {
    const international = digits.slice(2)
    if (international === '') return null
    return international
  }
  return `34${digits}`
}

// The number to call, as a link of the phone: with its international prefix
// and without spaces. `null` when there is no number to call.
export function phoneLink(written: string): string | null {
  const digits = internationalDigits(written)
  if (digits === null) return null
  return `tel:+${digits}`
}

// The number as it is read: in groups, so that it breaks between two of them
// when it does not fit in a line. A Spanish number written without a prefix
// keeps being written without it.
export function phoneInGroups(written: string): string {
  const digits = internationalDigits(written)
  if (digits === null) return written.trim()
  const spanish = digits.startsWith('34') && digits.length === 11
  const national = spanish ? digits.slice(2) : digits
  const written3 = national.replace(/(\d{3})(?=\d)/g, '$1 ')
  const hadPrefix =
    written.trim().startsWith('+') ||
    startsWithDoubleZero(written.replace(/\D/g, ''))
  if (spanish) return hadPrefix ? `+34 ${written3}` : written3
  return `+${written3}`
}

// Where the map of the system opens the address.
export function mapLink(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
