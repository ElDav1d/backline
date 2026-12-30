import { useState, type RefObject } from 'react'
import { signOut } from '@/shared/api/sign-out'
import { useFocusWhen } from '@/shared/focus/useFocusWhen'

// What a screen needs to offer to sign out: the wait, whether it could not be
// done, and what is done when pressed.
export interface SigningOut {
  waiting: boolean
  failed: boolean
  onSignOut: () => void
}

// Signs out. If it cannot be done the screen says so in its notice, `failedRef`,
// which takes the focus. If it is done, the page is left, and until then it
// goes on waiting. `forgetFailure` is for when the screen has something else to
// say in that notice.
export function useSignOut(failedRef: RefObject<HTMLElement | null>): {
  signingOut: SigningOut
  forgetFailure: () => void
} {
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [failures, setFailures] = useState(0)
  useFocusWhen(failedRef, failures)

  async function close() {
    setFailed(false)
    setWaiting(true)
    if (await signOut()) return
    setWaiting(false)
    setFailed(true)
    setFailures((turn) => turn + 1)
  }

  return {
    signingOut: { waiting, failed, onSignOut: () => void close() },
    forgetFailure: () => {
      setFailed(false)
    },
  }
}
