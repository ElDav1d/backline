// The number to call, as a link of the phone: with its international prefix
// and without spaces. A number written without a prefix is a Spanish one.
export function phoneLink(written: string): string {
  const digits = written.replace(/\D/g, '')
  return written.trim().startsWith('+') ? `tel:+${digits}` : `tel:+34${digits}`
}

// The number as it is read: in groups of three, so that it breaks between two
// of them when it does not fit in a line.
export function phoneInGroups(written: string): string {
  const trimmed = written.trim()
  const prefix = trimmed.startsWith('+') ? '+' : ''
  const digits = trimmed.replace(/\D/g, '')
  if (prefix === '' && digits.length === 9) {
    return digits.replace(/(\d{3})(?=\d)/g, '$1 ')
  }
  return `${prefix}${digits}`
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
