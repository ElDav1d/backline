// The wanted an address names, or null when the address names no wanted: its
// digits are a number with no zero in front, and that number is one that a
// JavaScript number holds without losing digits. A longer one reaches the API
// as another number, rounded, or as an exponent from 22 digits on, which the
// API does not accept.
export function wantedIdOf(address: string): number | null {
  if (!/^[1-9]\d*$/.test(address)) return null
  const id = Number(address)
  if (!Number.isSafeInteger(id)) return null
  return id
}
