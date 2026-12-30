import { CODE_STEP_KEY } from '@/shared/data-cache/data-cache-key'

// The step of the code, kept in the tab: the person leaves for the mail app and,
// when they come back, the screen would have forgotten where it was. It is
// not a secret: only the address the code was sent to.
const KEY = CODE_STEP_KEY

export function rememberCodeStep(email: string): void {
  sessionStorage.setItem(KEY, email)
}

export function recallCodeStep(): string | null {
  return sessionStorage.getItem(KEY)
}

export function forgetCodeStep(): void {
  sessionStorage.removeItem(KEY)
}
