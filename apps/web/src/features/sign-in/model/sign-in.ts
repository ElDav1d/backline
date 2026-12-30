import { texts } from '@/shared/texts/es'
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

// The address the person comes from, if they come from a task.
export function cameFromOf(from: { path: string } | null): string | null {
  if (from === null) return null
  return from.path
}

// What the person was doing when they had to identify themselves, if the screen
// knows it by its address. The name is never read from the address: an address
// that carried it would let any link write in the screen.
export function whatWasBeingDone(path: string): 'create-sheet' | null {
  const { pathname } = new URL(path, 'http://localhost')
  if (pathname === '/hojas/nueva') return 'create-sheet'
  return null
}

// Where to ask for another link when one no longer works. It says where the
// person was going, so that asking again does not lose what they were doing.
export function askAnotherHrefOf(returnTo: string | null): string {
  if (returnTo === null) return '/sign-in'
  return `/sign-in?volver=${encodeURIComponent(returnPathOf(returnTo))}`
}

// What the person is told after a wrong code.
export function wrongCodeMessage(attemptsLeft: number) {
  if (attemptsLeft === 0) return texts.signIn.code.expired
  return texts.signIn.code.wrong(attemptsLeft)
}

// The code step is locked once the code was refused too many times.
export function codeStepIsLocked(lockedTurns: number): boolean {
  return lockedTurns > 0
}
