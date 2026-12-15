// The step of the code, kept in the tab: the person leaves for the mail app and,
// when they come back, the screen would have forgotten where it was. It is
// not a secret: only the address the code was sent to.
const KEY = 'sign-in-code-step'

export function rememberCodeStep(email: string): void {
  sessionStorage.setItem(KEY, email)
}

export function recallCodeStep(): string | null {
  return sessionStorage.getItem(KEY)
}

export function forgetCodeStep(): void {
  sessionStorage.removeItem(KEY)
}
