// The same shape the API asks of an address: something, an at sign, something.
const EMAIL_SHAPE = /^[^@\s]+@[^@\s]+$/

export function looksLikeEmail(value: string): boolean {
  return EMAIL_SHAPE.test(value.trim())
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export const CODE_LENGTH = 6

// Where to go once signed in. Only an address of this web: anything that
// could take the person to another site is ignored.
export function returnPathOf(requested: string | null): string {
  if (requested === null) return '/'
  const isOwnPath =
    requested.startsWith('/') &&
    !requested.startsWith('//') &&
    !requested.includes('\\')
  return isOwnPath ? requested : '/'
}
