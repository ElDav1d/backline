// The digits of a number, with its country code: a number written without one
// is a Spanish one, and «00» is «+». `null` when it has no digits.
function internationalDigits(written: string): string | null {
  const trimmed = written.trim()
  const digits = trimmed.replace(/\D/g, '')
  if (digits === '') return null
  if (trimmed.startsWith('+')) return digits
  if (digits.startsWith('00')) {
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
  const hadPrefix = /^\s*(\+|00)/.test(written)
  if (spanish) return hadPrefix ? `+34 ${written3}` : written3
  return `+${written3}`
}

// Where the map of the system opens the address.
export function mapLink(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

// Whether `day` is the day before `today`, in the clock of the device.
export function isDayBefore(day: Date, today: Date): boolean {
  const before = new Date(today)
  before.setDate(today.getDate() - 1)
  return (
    day.getFullYear() === before.getFullYear() &&
    day.getMonth() === before.getMonth() &&
    day.getDate() === before.getDate()
  )
}
