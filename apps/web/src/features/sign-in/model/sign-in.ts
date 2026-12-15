// The same shape the API asks of an address: something, an at sign, something.
const EMAIL_SHAPE = /^[^@\s]+@[^@\s]+$/

export function looksLikeEmail(value: string): boolean {
  return EMAIL_SHAPE.test(value.trim())
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export const CODE_LENGTH = 6

// Where to go once signed in. Only an address of this web: the browser reads
// the address as it will, so it is resolved the same way and kept only if it
// stays in this origin. A path that starts with two slashes would be read as
// another site once it is a link, and an address that cannot be read is not
// one: both go to the start.
export function returnPathOf(requested: string | null): string {
  if (requested === null) return '/'
  const { origin } = window.location
  let target: URL
  try {
    target = new URL(requested, origin)
  } catch {
    return '/'
  }
  if (target.origin !== origin) return '/'
  const path = target.pathname + target.search + target.hash
  return path.startsWith('//') ? '/' : path
}
